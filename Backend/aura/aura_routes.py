from flask import request, jsonify
from flask_cors import cross_origin
from . import aura_bp
from .context import analyze_text_context
from .predictor import predict_pre_disease_risk
from .reasoner import generate_explanation
from .graph import save_event
from .recommender import build_action_plan
from .helpers import format_response

@aura_bp.route("/analyze", methods=["POST"])
@cross_origin()
def analyze_aura():
    """
    Analyze user health data and return predicted diseases, risk, reasoning, and action plan.
    """
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"message": "Invalid request: JSON body required"}), 400

    text = data.get("text", "")
    voice = data.get("voice")
    image = data.get("image")
    report = data.get("report")
    daily_routine = data.get("daily_routine", {})
    location = data.get("location", {})

    context_input = {
        "text": text,
        "voice": voice,
        "image": image,
        "report": report,
        "daily_routine": daily_routine,
        "location": location
    }

    context = analyze_text_context(context_input)
    predictions = predict_pre_disease_risk(text or str(context))
    reasoning = generate_explanation(context=text or str(context), risk_pred=predictions)
    action_plan = build_action_plan(text or str(context), predictions)

    # Save event for history tracking
    token = getattr(request, "token", "anonymous")
    save_event(token, context, predictions)

    response = format_response(
        risk_pred=predictions,
        reasoning=reasoning,
        action_plan=action_plan,
        next_check="48 hours"
    )

    return jsonify(response), 200
