# aura2/services/predictor.py
import os
import json
import re
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    raise ValueError("Missing GOOGLE_API_KEY")

genai.configure(api_key=GOOGLE_API_KEY)


def extract_json(text: str):
    """Extract JSON object from AI response text."""
    # Remove code blocks and trim
    text = re.sub(r"```json|```", "", text, flags=re.IGNORECASE).strip()
    # Find first JSON object
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            return None
    return None


def predict_pre_disease_risk(user_input: str):
    """
    Predict early-stage diseases, risk, tips, summary, and reasoning.
    Forces all fields to be filled using a structured prompt.
    """
    # fallback if AI fails
    minimal_output = {
        "early_risk": "Unknown",
        "possible_conditions": ["Dehydration", "Anemia", "Vitamin B12 Deficiency"],
        "summary": "Unable to provide a confident prediction. Consult a doctor.",
        "tips": [
            "Stay hydrated",
            "Eat a balanced diet",
            "Keep a symptom diary",
            "Consult a healthcare professional"
        ],
        "reasoning": "AI could not generate prediction."
    }

    prompt = f"""
You are a highly reliable medical AI assistant. Do NOT provide vague answers. A patient reports these symptoms:
"{user_input}"

You MUST return a JSON object ONLY with the following keys: early_risk, possible_conditions, summary, tips, reasoning.

Requirements:
1. "early_risk": Must be one of "Low", "Moderate", or "High".
2. "possible_conditions": List 1-3 real medical conditions or diseases that plausibly explain the symptoms. 
   - Never leave empty. If unsure, provide plausible conditions.
3. "tips": Provide 3-5 actionable steps the patient can take for symptom management. Must be practical.
4. "summary": Provide a concise 1-line summary for the patient.
5. "reasoning": Provide detailed explanation including why the risk level was chosen and how the symptoms relate to the conditions.

Return JSON only. No extra text. Example:

{{
  "early_risk": "Moderate",
  "possible_conditions": ["Dehydration", "Anemia", "Vitamin B12 Deficiency"],
  "summary": "Symptoms suggest a moderate risk; see a doctor for evaluation.",
  "tips": ["Stay hydrated", "Eat a balanced diet", "Keep a symptom diary", "Consult a healthcare professional"],
  "reasoning": "The patient reports headaches, dizziness, tingling, and lightheadedness. These symptoms are non-specific but could indicate dehydration, anemia, or vitamin B12 deficiency. Risk is moderate due to persistence of symptoms."
}}
"""

    try:
        model = genai.GenerativeModel("gemini-2.5-pro")
        response = model.generate_content(prompt)

        if not response or not hasattr(response, "text"):
            return minimal_output

        data = extract_json(response.text)
        if not data:
            return minimal_output

        # Post-processing: fill missing keys from minimal_output
        output = {
            "early_risk": data.get("early_risk", minimal_output["early_risk"]),
            "possible_conditions": data.get("possible_conditions") or minimal_output["possible_conditions"],
            "summary": data.get("summary", minimal_output["summary"]),
            "tips": data.get("tips") or minimal_output["tips"],
            "reasoning": data.get("reasoning", minimal_output["reasoning"])
        }

        # Ensure possible_conditions list is max 3
        if not isinstance(output["possible_conditions"], list):
            output["possible_conditions"] = minimal_output["possible_conditions"]
        output["possible_conditions"] = output["possible_conditions"][:3]

        # Ensure tips is a list
        if not isinstance(output["tips"], list):
            output["tips"] = minimal_output["tips"]

        return output

    except Exception as e:
        print("Error in Gemini predictor:", e)
        return minimal_output
