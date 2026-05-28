from flask import Blueprint, request, jsonify
from common.utils import success_response, error_response
from chatbot.chatbot_service import run_gemini_chat
from chatbot.utils import validate_json, emergency_detected, is_medical_related, now_ts
from functools import wraps
import threading
from collections import deque, defaultdict
from auth.utils import verify_token  # from auth module
import time


chatbot_bp = Blueprint("chatbot", __name__)

# ---------------- SESSION & RATE LIMIT ----------------
_sessions_lock = threading.Lock()
_sessions = {}
_rate_limits = defaultdict(deque)
MAX_HISTORY_MESSAGES = 30
SESSION_TTL_SECONDS = 60 * 60 * 24
RATE_LIMIT_REQUESTS = 60
RATE_LIMIT_WINDOW = 60

# ---------------- AUTH DECORATOR ----------------
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("Authorization")
        if not token:
            return error_response("Token is missing", 401)
        decoded = verify_token(token)
        if not decoded:
            return error_response("Invalid or expired token", 401)
        return f(*args, **kwargs)
    return decorated

# ---------------- SESSION UTILS ----------------
def ensure_session(session_id=None):
    if not session_id:
        session_id = f"sess_{now_ts()}_{int(time.time() * 1000) % 1000}"
    with _sessions_lock:
        if session_id not in _sessions:
            _sessions[session_id] = {"history": deque(maxlen=MAX_HISTORY_MESSAGES), "last_seen": now_ts()}
        else:
            _sessions[session_id]["last_seen"] = now_ts()
    return session_id, _sessions[session_id]

def rate_limit_exceeded(ip):
    dq = _rate_limits[ip]
    now = now_ts()
    while dq and dq[0] <= now - RATE_LIMIT_WINDOW:
        dq.popleft()
    if len(dq) >= RATE_LIMIT_REQUESTS:
        return True
    dq.append(now)
    return False

def get_client_ip():
    if request.headers.get("X-Forwarded-For"):
        return request.headers.get("X-Forwarded-For").split(",")[0].strip()
    return request.remote_addr or "unknown"

# ---------------- CHATBOT ENDPOINT ----------------
@chatbot_bp.route("/ask", methods=["POST"])
# @token_required
@validate_json(required_keys=["message"])
def ask_chatbot():
    data = request.get_json()
    user_message = data.get("message").strip()
    session_id = data.get("session_id")
    ip = get_client_ip()

    if not user_message:
        return error_response("Empty 'message' provided")

    if rate_limit_exceeded(ip):
        return error_response("Rate limit exceeded", 429)

    sid, session = ensure_session(session_id)
    history = session["history"]

    # Emergency detection
    if emergency_detected(user_message):
        reply = "🚨 Emergency detected! Contact local emergency services immediately."
        history.append(("user", user_message))
        history.append(("assistant", reply))
        return jsonify({"reply": reply, "session_id": sid, "emergency": True, "history_length": len(history)})

    # Medical filter
    if not is_medical_related(user_message):
        reply = "🩺 Please ask medical-related questions only."
        history.append(("user", user_message))
        history.append(("assistant", reply))
        return jsonify({"reply": reply, "session_id": sid, "medical_restriction": True, "history_length": len(history)})

    # System prompt
    system_prompt = (
        "You are a safe and supportive AI medical assistant. "
        "Provide calm, clear, medically accurate guidance. "
        "Never give direct diagnoses; always recommend consulting a healthcare provider."
    )

    # Call Gemini
    history.append(("user", user_message))
    success, reply = run_gemini_chat(history, system_prompt)
    if not success:
        return error_response(reply, 500)
    history.append(("assistant", reply))

    return jsonify({
        "reply": reply,
        "session_id": sid,
        "history": [{"role": r, "text": t} for r, t in history],
        "history_length": len(history)
    })
