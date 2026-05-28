def build_action_plan(context, risk_pred):
    plan = risk_pred.get("action_plan", {})
    plan["reminder"] = "Reassess your symptoms if they persist after 48 hours."
    return plan
