from flask import Blueprint, request, jsonify
from common.db import db
from auth.token_decorator import token_required
from datetime import datetime
import base64
from bson.objectid import ObjectId
from flask_cors import cross_origin

records_bp = Blueprint("records", __name__)

records_coll = db["health_records"]

@records_bp.route("/upload", methods=["POST"])
@token_required
def upload_record(user):
    # Accept JSON: patient_email, type (text/image), date, doctor_id, content (string or base64)
    try:
        data = request.get_json(force=True)
        data["uploaded_by"] = user.get("email")
        data["uploaded_at"] = datetime.utcnow()
        res = records_coll.insert_one(data)
        return jsonify({"ok": True, "id": str(res.inserted_id)})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@records_bp.route("/list", methods=["GET"])
@token_required
def list_records(user):
    # Filters: patient_email, date_from, date_to, type, doctor_id
    q = {}
    patient = request.args.get("patient_email")
    if patient:
        q["patient_email"] = patient
    rtype = request.args.get("type")
    if rtype:
        q["type"] = rtype
    docs = list(records_coll.find(q).sort("uploaded_at", -1))
    for d in docs:
        d["id"] = str(d.get("_id"))
        d.pop("_id", None)
    return jsonify({"ok": True, "records": docs})

@records_bp.route("/get/<id>", methods=["GET"])
@token_required
def get_record(user, id):
    try:
        try:
            oid = ObjectId(id)
        except Exception:
            return jsonify({"ok": False, "error": "Invalid id"}), 400
        d = records_coll.find_one({"_id": oid})
        if not d:
            return jsonify({"ok": False, "error": "Not found"}), 404
        d["id"] = str(d.get("_id"))
        d.pop("_id", None)
        return jsonify({"ok": True, "record": d})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@records_bp.route('/delete/<record_id>', methods=['DELETE', 'OPTIONS'])
@cross_origin()
@token_required
def delete_record(user, record_id):
    try:
        # Validate ObjectId
        try:
            oid = ObjectId(record_id)
        except Exception:
            return jsonify({"ok": False, "error": "Invalid id"}), 400

        res = records_coll.delete_one({'_id': oid})
        if res.deleted_count == 0:
            return jsonify({"ok": False, "error": "Not found"}), 404
        return jsonify({"ok": True, "message": 'Record deleted'}), 200
    except Exception as e:
        return jsonify({'ok': False, 'error': str(e)}), 500

@records_bp.route('/update/<record_id>', methods=['PUT', 'OPTIONS'])
@cross_origin()
@token_required
def update_record(user, record_id):
    try:
        try:
            oid = ObjectId(record_id)
        except Exception:
            return jsonify({"ok": False, "error": "Invalid id"}), 400

        updated_data = request.get_json(force=True)
        res = records_coll.update_one({'_id': oid}, {'$set': updated_data})
        if res.matched_count == 0:
            return jsonify({"ok": False, "error": "Not found"}), 404
        return jsonify({'ok': True, 'message': 'Record updated'}), 200
    except Exception as e:
        return jsonify({'ok': False, 'error': str(e)}), 500
