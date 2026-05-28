from flask import Blueprint, request, jsonify
from common.db import db
from auth.token_decorator import token_required
from datetime import datetime
from bson.objectid import ObjectId

appointments_bp = Blueprint("appointments", __name__)

# Collections
appointments_coll = db["appointments"]


@appointments_bp.route("/book", methods=["POST"])
@token_required
def book_appointment(user):
    data = request.get_json(force=True)
    # Expected: patient_email, doctor_id, datetime, reason
    try:
        data["created_by"] = user.get("email")
        data["status"] = "scheduled"
        data["created_at"] = datetime.utcnow()
        res = appointments_coll.insert_one(data)
        return jsonify({"ok": True, "id": str(res.inserted_id)})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@appointments_bp.route("/reschedule/<id>", methods=["POST"])
@token_required
def reschedule_appointment(user, id):
    data = request.get_json(force=True)
    try:
        new_dt = data.get("datetime")
        try:
            oid = ObjectId(id)
        except Exception:
            return jsonify({"ok": False, "error": "Invalid id"}), 400
        appointments_coll.update_one({"_id": oid}, {"$set": {"datetime": new_dt, "status": "rescheduled"}})
        return jsonify({"ok": True})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@appointments_bp.route("/cancel/<id>", methods=["POST"])
@token_required
def cancel_appointment(user, id):
    try:
        try:
            oid = ObjectId(id)
        except Exception:
            return jsonify({"ok": False, "error": "Invalid id"}), 400
        appointments_coll.update_one({"_id": oid}, {"$set": {"status": "cancelled"}})
        return jsonify({"ok": True})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@appointments_bp.route("/list", methods=["GET"])
@token_required
def list_appointments(user):
    # Query params: patient_email (optional)
    patient = request.args.get("patient_email") or user.get("email")
    items = list(appointments_coll.find({"patient_email": patient}))
    for it in items:
        it["id"] = str(it.get("_id"))
        it.pop("_id", None)
    return jsonify({"ok": True, "appointments": items})
