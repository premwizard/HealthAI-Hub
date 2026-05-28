from flask import Blueprint, request, jsonify
from .utils.auth_decorator import login_required
from .dietitian_service import generate_meal_plan_gemini

dietitian_bp = Blueprint("dietitian", __name__)

@dietitian_bp.route("/generate", methods=["POST"])
# @login_required
def generate_meal_plan():
    user_data = request.get_json(force=True)
    try:
        plan = generate_meal_plan_gemini(user_data)
        return jsonify(plan)
    except Exception as e:
        return jsonify({"plan": [], "error": str(e)}), 500
