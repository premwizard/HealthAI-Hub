from ..utils.prompts import build_clone_simulation_prompt
from .llm_client import run_llm
from .risk import compute_risk
import copy
import json
from typing import Dict, List

SESSION_STORE: Dict[str, List[dict]] = {}

def jsonify(obj):
    return json.dumps(obj, indent=2)

def run_initial_simulation(profile: dict, change: str, tone="neutral", forecast_days=7):
    prompt = build_clone_simulation_prompt(profile, change, tone, forecast_days)
    ok, text, parsed = run_llm(prompt)
    # If LLM failed or returned empty, synthesize a conservative fallback
    if not ok or not parsed or (isinstance(parsed, dict) and len(parsed) == 0):
        # synthesize fallback using compute_risk
        fallback = synthesize_simulation(profile, change, forecast_days)
        # attach raw_output for debugging
        fallback["_raw_output"] = text
        fallback["_fallback"] = True
        # normalize forecast to forecast_by_day
        fallback["forecast_by_day"] = {f"day {f['day']}": f for f in fallback.get("forecast", [])}
        return fallback

    return parsed


def synthesize_simulation(profile: dict, change: str, forecast_days: int = 7) -> dict:
    """
    Build a conservative fallback simulation when LLM fails or returns empty.
    Uses compute_risk to populate risk fields and sensible defaults for vitals/forecast.
    """
    # derive simple vitals defaults
    stress = (profile.get("lifestyle", {}) or {}).get("stress_level", "medium")
    if isinstance(stress, str):
        stress = stress.lower()
    mental_state = "calm"
    if stress == "high":
        mental_state = "anxious"
    elif stress == "medium":
        mental_state = "irritable"

    vitals = {
        "bp": "120/80",
        "hr": 75,
        "temperature": "98.6°F",
        "spo2": "98%",
        "respiratory_rate": 16,
    }

    # compute risk using available profile data
    risk = compute_risk(profile, vitals)

    # summary and advice based on risk
    if risk["risk_level"] == "low":
        advice = "Maintain healthy habits; follow the planned changes and monitor progress."
    elif risk["risk_level"] == "medium":
        advice = "Adopt the planned lifestyle changes and consult a healthcare professional if symptoms persist."
    else:
        advice = "Seek evaluation from a healthcare professional promptly."

    # build daily forecast
    forecast = []
    for d in range(1, max(1, int(forecast_days)) + 1):
        forecast.append({
            "day": d,
            "vitals": {"bp": vitals["bp"], "hr": vitals["hr"], "spo2": vitals["spo2"]},
            "risk_level": risk["risk_level"]
        })

    return {
        "new_symptoms": [],
        "vitals": vitals,
        "mental_state": mental_state,
        "risk_level": risk["risk_level"],
        "confidence": risk.get("risk_confidence", 50),
        "summary": f"Fallback simulation: basic forecast based on profile data. Risk: {risk['risk_level']}",
        "advice": advice,
        "system_effects": {},
        "alerts": [],
        "forecast": forecast,
        "forecast_by_day": {f"day {f['day']}": f for f in forecast},
        "confidence_breakdown": {},
        "risk": risk,
    }

def refine_with_risk_and_advice(profile: dict, sim_result: dict, change: str, tone="neutral"):
    current_vitals = sim_result.get("vitals", {})
    risk = compute_risk(profile, current_vitals)

    composition = {
        "profile": profile,
        "initial_simulation": sim_result,
        "computed_risk": risk,
        "change": change,
        "tone": tone
    }

    prompt = f"""
You are a medical simulation assistant.

Return STRICTLY valid JSON, double quotes only.
Use the following template:
{{
  "new_symptoms": [],
  "vitals": {{ }},
  "mental_state": "",
  "risk_level": "",
  "confidence": 0,
  "summary": "",
  "advice": "",
  "system_effects": {{ }},
  "alerts": [],
  "forecast": [],
  "confidence_breakdown": {{}}
}}

Respond ONLY with JSON, no extra text.
Composition data:
{jsonify(composition)}
"""

    ok, text, parsed = run_llm(prompt)
    # If refine step failed or returned empty, provide a synthesized refinement using compute_risk
    if not ok or not parsed or (isinstance(parsed, dict) and len(parsed) == 0):
        synthesized = {
            "new_symptoms": [],
            "vitals": current_vitals or {},
            "mental_state": sim_result.get("mental_state", ""),
            "risk_level": risk.get("risk_level"),
            "confidence": risk.get("risk_confidence"),
            "summary": f"Synthesized refinement based on computed risk: {risk.get('risk_level')}",
            "advice": sim_result.get("advice", "") or ("Follow up with your provider" if risk.get("risk_level") != "low" else "Continue healthy habits"),
            "system_effects": {},
            "alerts": [],
            "forecast": sim_result.get("forecast", []),
            "confidence_breakdown": {},
            "risk": risk,
            "_raw_output": text,
            "_fallback": True,
        }
        # ensure forecast_by_day exists
        synthesized["forecast_by_day"] = {f"day {f['day']}": f for f in synthesized.get("forecast", [])}
        return synthesized

    # normalize parsed forecast to forecast_by_day if needed
    if isinstance(parsed, dict):
        if parsed.get("forecast") and not parsed.get("forecast_by_day"):
            try:
                parsed["forecast_by_day"] = {f"day {int(f.get('day'))}": f for f in parsed.get("forecast", [])}
            except Exception:
                parsed["forecast_by_day"] = {}
        parsed["risk"] = risk
    return parsed

def run_scenarios(profile: dict, base_change: str, scenarios: List[str], tone="neutral", forecast_days=7):
    scenario_results = []
    cumulative_profile = copy.deepcopy(profile)

    for s in scenarios:
        res = run_initial_simulation(profile, s, tone, forecast_days)
        if "error" in res:
            scenario_results.append({"scenario": s, "error": res})
            continue
        refined = refine_with_risk_and_advice(profile, res, s, tone)
        scenario_results.append({"scenario": s, "result": res, "refined": refined})

    cumulative_change = " then ".join(scenarios) if scenarios else base_change
    cumulative_res = run_initial_simulation(cumulative_profile, cumulative_change, tone, forecast_days)
    cumulative_refined = {}
    if "error" not in cumulative_res:
        cumulative_refined = refine_with_risk_and_advice(cumulative_profile, cumulative_res, cumulative_change, tone)

    return {
        "individual_scenarios": scenario_results,
        "cumulative": {"change": cumulative_change, "result": cumulative_res, "refined": cumulative_refined}
    }

def register_session_entry(session_id: str, entry: dict):
    global SESSION_STORE
    if session_id not in SESSION_STORE:
        SESSION_STORE[session_id] = []
    SESSION_STORE[session_id].append(entry)
    SESSION_STORE[session_id] = SESSION_STORE[session_id][-20:]
