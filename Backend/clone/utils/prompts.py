def build_clone_simulation_prompt(profile, change_instruction, tone="neutral", forecast_days=7):
    return f"""
You are a medical simulation AI.

The clone profile is:
{profile}

Apply this change:
"{change_instruction}"

Tone: {tone}
Forecast: {forecast_days} days

Return ONLY valid JSON, strictly in this format:

{{
  "new_symptoms": ["..."],
  "vitals": {{
    "bp": "120/80",
    "hr": 75,
    "temperature": "98.6°F",
    "spo2": "98%",
    "respiratory_rate": 16
  }},
  "mental_state": "calm|anxious|irritable|confused",
  "risk_level": "low|medium|high",
  "confidence": 0-100,
  "summary": "brief explanation",
  "advice": "short next steps",
  "system_effects": {{
    "cardiovascular": "...",
    "respiratory": "...",
    "mental": "...",
    "metabolic": "..."
  }},
  "alerts": [
    {{"type": "warning", "message": "..."}},
    {{"type": "tip", "message": "..."}}
  ],
  "forecast": [
    {{
      "day": 1,
      "vitals": {{"bp": "120/80", "hr": 75, "spo2": "98%"}},
      "risk_level": "medium"
    }},
    {{
      "day": 2,
      "vitals": {{"bp": "118/78", "hr": 74, "spo2": "99%"}},
      "risk_level": "low"
    }}
  ],
  "confidence_breakdown": {{
    "vitals_prediction": 85,
    "mental_state_prediction": 70,
    "risk_level_prediction": 90
  }}
}}

🛑 Do not add any explanations or markdown.
"""
