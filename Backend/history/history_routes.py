from flask import Blueprint, request
from common.db import db
from auth.token_decorator import token_required
from datetime import datetime
from common.utils import success_response, error_response

history_bp = Blueprint("history", __name__)

history_coll = db["history"]


@history_bp.route("/add", methods=["POST"])
@token_required
def add_history(user):
    try:
        data = request.get_json(force=True) or {}
        required = ["type", "prediction"]
        if not all(k in data for k in required):
            return error_response("Missing required fields: type, prediction", 400)

        doc = {
            "user_email": user.get("email"),
            "type": data.get("type"),
            "prediction": data.get("prediction"),
            "explanation": data.get("explanation", ""),
            "metadata": data.get("metadata", {}),
            "timestamp": datetime.utcnow(),
        }
        res = history_coll.insert_one(doc)
        return success_response({"id": str(res.inserted_id)}, "History saved")
    except Exception as e:
        print("Error in add_history:", e)
        return error_response("Internal server error", 500)


@history_bp.route("/list", methods=["GET"])
@token_required
def list_history(user):
    try:
        typ = request.args.get("type")
        q = {"user_email": user.get("email")}
        if typ:
            q["type"] = typ
        items = list(history_coll.find(q).sort("timestamp", -1))
        for it in items:
            it["id"] = str(it.get("_id"))
            # serialize timestamp
            if it.get("timestamp"):
                try:
                    it["timestamp"] = it["timestamp"].isoformat()
                except Exception:
                    pass
            it.pop("_id", None)
        return success_response(items, "History fetched")
    except Exception as e:
        print("Error in list_history:", e)
        return error_response("Internal server error", 500)
