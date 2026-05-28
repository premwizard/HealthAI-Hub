def format_response(risk_pred, reasoning, action_plan, next_check="48 hours"):
    """
    Format the structured AI response to send back to the frontend.
    """
    # The predictor returns keys like: early_risk, possible_conditions, summary, tips, reasoning
    # Normalize and provide safe defaults so the frontend always receives consistent types.
    early_risk = risk_pred.get("early_risk") or risk_pred.get("risk_level") or "Unknown"
    possible_conditions = risk_pred.get("possible_conditions") or risk_pred.get("conditions") or []
    summary = risk_pred.get("summary", "")
    tips = risk_pred.get("tips") or []

    # Ensure correct types
    if not isinstance(possible_conditions, list):
        possible_conditions = []
    if not isinstance(tips, list):
        tips = []

    return {
        "early_risk": early_risk,
        "possible_conditions": possible_conditions,
        "summary": summary,
        "reasoning": reasoning,
        "action_plan": action_plan,
        "tips": tips,
        "next_check": next_check
    }
