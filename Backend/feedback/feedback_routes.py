from flask import Blueprint, request, jsonify
from common.db import db
from auth.token_decorator import token_required
from datetime import datetime
from bson.objectid import ObjectId

feedback_bp = Blueprint("feedback", __name__)

feedback_coll = db["feedback"]


@feedback_bp.route("/submit", methods=["POST"])
@token_required
def submit_feedback(user):
    try:
        data = request.get_json(force=True)
        # expected: patient_email, doctor_id, rating (1-5), comment
        data["submitted_by"] = user.get("email")
        data["submitted_at"] = datetime.utcnow()
        feedback_coll.insert_one(data)
        return jsonify({"ok": True})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@feedback_bp.route("/list", methods=["GET"])
def list_feedback():
    # optional filter: doctor_id
    doc = request.args.get("doctor_id")
    q = {}
    if doc:
        q["doctor_id"] = doc
    items = list(feedback_coll.find(q))
    for it in items:
        it["id"] = str(it.get("_id"))
        it.pop("_id", None)
    return jsonify({"ok": True, "feedback": items})


@feedback_bp.route("/summary/<doctor_id>", methods=["GET"])
def doctor_summary(doctor_id):
    items = list(feedback_coll.find({"doctor_id": doctor_id}))
    if not items:
        return jsonify({"ok": True, "summary": {"count": 0, "avg_rating": None}})
    count = len(items)
    total = 0
    for it in items:
        try:
            total += float(it.get("rating", 0))
        except Exception:
            continue
    avg = total / count if count else None
    return jsonify({"ok": True, "summary": {"count": count, "avg_rating": avg}})
