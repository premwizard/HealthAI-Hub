import time
from collections import deque, defaultdict
from functools import wraps
from flask import request, jsonify

# ---------------- CONFIG ----------------
MAX_HISTORY_MESSAGES = 30
SESSION_TTL_SECONDS = 60 * 60 * 24  # 1 day
RATE_LIMIT_REQUESTS = 60
RATE_LIMIT_WINDOW = 60  # seconds
EMERGENCY_KEYWORDS = [
    "suicide", "kill myself", "self-harm", "chest pain", "severe bleeding",
    "unconscious", "not breathing", "no pulse", "stroke", "severe allergic"
]

# ---------------- STORAGE ----------------
_sessions = {}
_sessions_lock = None  # will set in routes.py
_rate_limits = defaultdict(deque)

# ---------------- HELPERS ----------------
def now_ts():
    return int(time.time())

def emergency_detected(user_text):
    txt = (user_text or "").lower()
    return any(kw in txt for kw in EMERGENCY_KEYWORDS)

def is_medical_related(text):
    medical_terms = [
        "symptom", "disease", "illness", "health", "pain", "doctor", "treatment",
        "diagnosis", "medicine", "injury", "infection", "blood", "fever", "cough",
        "vomit", "headache", "diabetes", "asthma", "depression", "anxiety",
        "pressure", "heart", "skin", "eye", "stomach", "urine", "sleep", "body"
    ]
    text_lower = text.lower()
    return any(term in text_lower for term in medical_terms)

def validate_json(required_keys=None):
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            if not request.is_json:
                return jsonify({"error": "Request must be application/json"}), 400
            data = request.get_json()
            if required_keys:
                for k in required_keys:
                    if k not in data:
                        return jsonify({"error": f"Missing '{k}' in request body"}), 400
            return f(*args, **kwargs)
        return wrapper
    return decorator
