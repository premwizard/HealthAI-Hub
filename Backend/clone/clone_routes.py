# clone/clone_routes.py
from flask import Blueprint, request, jsonify
from flask_cors import cross_origin
import uuid
from .utils.auth_decorator import login_required
from .services.simulator import (
    run_initial_simulation,
    refine_with_risk_and_advice,
    run_scenarios,
    register_session_entry,
    SESSION_STORE

)

clone_bp = Blueprint("clone", __name__, url_prefix="/clone")


@clone_bp.route("/", methods=["GET"])
def home():
    return "✅ Digital Health Clone API (advanced) — POST /simulate-clone"


@clone_bp.route("/simulate-clone", methods=["POST"])
@cross_origin()  # enable CORS for this route
# @login_required
def simulate_clone():
    payload = request.get_json(force=True) or {}

    profile = payload.get("profile", {})
    change = payload.get("change") or payload.get("change_instruction") or ""
    tone = payload.get("tone", "neutral")
    forecast_days = int(payload.get("forecast_days", 7))
    session_id = payload.get("session_id") or str(uuid.uuid4())
    scenarios = payload.get("scenarios", [])

    # Validate required fields
    if not profile or not change:
        return jsonify({"error": "Missing 'profile' or 'change'"}), 400

    # Run initial simulation
    initial = run_initial_simulation(profile, change, tone, forecast_days)
    if "error" in initial:
        # Return partial response with error details rather than hanging
        entry = {
            "id": str(uuid.uuid4()),
            "profile": profile,
            "change": change,
            "initial": initial,
            "refined": {},
            "scenarios": {},
            "tone": tone,
            "forecast_days": forecast_days
        }
        register_session_entry(session_id, entry)
        return jsonify({
            "session_id": session_id,
            "entry_id": entry["id"],
            "initial_simulation": initial,
            "refined": {},
            "scenarios": {},
            "history_for_session": SESSION_STORE.get(session_id, [])
        }), 202

    # Refine with risk scoring and advice
    refined = refine_with_risk_and_advice(profile, initial, change, tone)
    # If refinement failed, return partial result
    if isinstance(refined, dict) and refined.get("error"):
        entry = {
            "id": str(uuid.uuid4()),
            "profile": profile,
            "change": change,
            "initial": initial,
            "refined": refined,
            "scenarios": {},
            "tone": tone,
            "forecast_days": forecast_days
        }
        register_session_entry(session_id, entry)
        return jsonify({
            "session_id": session_id,
            "entry_id": entry["id"],
            "initial_simulation": initial,
            "refined": refined,
            "scenarios": {},
            "history_for_session": SESSION_STORE.get(session_id, [])
        }), 202

    scenarios_output = run_scenarios(profile, change, scenarios, tone, forecast_days)

    # Register session entry
    entry = {
        "id": str(uuid.uuid4()),
        "profile": profile,
        "change": change,
        "initial": initial,
        "refined": refined,
        "scenarios": scenarios_output,
        "tone": tone,
        "forecast_days": forecast_days
    }
    register_session_entry(session_id, entry)

    # Return full response
    return jsonify({
        "session_id": session_id,
        "entry_id": entry["id"],
        "initial_simulation": initial,
        "refined": refined,
        "scenarios": scenarios_output,
        "history_for_session": SESSION_STORE.get(session_id, [])
    }), 200
