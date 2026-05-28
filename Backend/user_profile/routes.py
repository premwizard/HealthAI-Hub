from flask import Blueprint, request, jsonify
from common.db import db
from common.utils import success_response, error_response
from auth.token_decorator import token_required  # new decorator

profiles_collection = db["profiles"]
users_collection = db["users"]

profile_bp = Blueprint("profile", __name__)

# ✅ Ensure profile exists
def ensure_profile_exists(user_email):
    profile = profiles_collection.find_one({"email": user_email})
    if not profile:
        user = users_collection.find_one({"email": user_email})
        if user:
            profiles_collection.insert_one({
                "user_id": str(user["_id"]),
                "name": user.get("name", ""),
                "email": user.get("email", ""),
                "age": user.get("age", ""),
                "gender": user.get("gender", ""),
                "height": user.get("height", ""),
                "weight": user.get("weight", ""),
                "phone": user.get("phone", ""),
                "address": user.get("address", ""),
                "blood_group": user.get("blood_group", ""),
                "medical_history": user.get("medical_history", []),
            })

# ✅ Get profile
@profile_bp.route("/get", methods=["GET"])
@token_required
def get_profile(current_user):
    try:
        email = current_user["email"]
        ensure_profile_exists(email)
        profile = profiles_collection.find_one({"email": email})
        profile["_id"] = str(profile["_id"])
        return success_response(profile, "Profile fetched successfully")
    except Exception as e:
        return error_response(str(e), 500)

# ✅ Update profile
@profile_bp.route("/update", methods=["POST"])
@token_required
def update_profile(current_user):
    try:
        data = request.get_json(force=True) or {}

        # basic validation
        if not isinstance(data, dict) or len(data) == 0:
            return error_response("No profile data provided", 400)

        email = current_user.get("email")
        if not email:
            return error_response("Authenticated user has no email", 401)

        # strip empty-string fields
        update_data = {k: v for k, v in data.items() if v != ""}

        # Remove any fields that should not be updated by clients
        forbidden = {"_id", "user_id", "email"}
        for f in forbidden:
            if f in update_data:
                update_data.pop(f, None)

        if not update_data:
            return error_response("No updatable fields provided", 400)

        # Update profile safely
        profiles_collection.update_one(
            {"email": email},
            {"$set": update_data},
            upsert=True
        )

        # Sync with users collection (best-effort)
        try:
            users_collection.update_one(
                {"email": email},
                {"$set": update_data}
            )
        except Exception as inner_e:
            # don't fail the whole request if users sync fails; log and continue
            print(f"Warning: failed to sync users collection: {inner_e}")

        return success_response({"updated": update_data}, "Profile updated successfully")
    except Exception as e:
        # Log server-side for easier debugging and return generic error
        print(f"Error in update_profile: {e}")
        return error_response("Internal server error while updating profile", 500)
