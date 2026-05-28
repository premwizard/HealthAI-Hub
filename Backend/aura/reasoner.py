# aura2/services/reasoner.py
import os
import re
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise ValueError("Missing GOOGLE_API_KEY")

genai.configure(api_key=api_key)


def generate_explanation(context, risk_pred, detail_level="medium"):
    """
    Uses Gemini AI to generate reasoning explanation based on context and predictions.
    Returns a string explanation including the predicted diseases.
    """
    default_explanation = "No explanation could be generated at this time. Please try again later."

    try:
        model = genai.GenerativeModel("gemini-2.5-flash")

        prompt = f"""
        You are an AI medical reasoning assistant.
        Context: {context}
        Prediction: {risk_pred}

        Provide a {detail_level}-level explanation including:
        1. Why this risk level was predicted
        2. Possible causes
        3. Suggestions to improve health
        4. Mention the predicted diseases explicitly

        Return as plain text (no JSON or markdown formatting).
        """

        response = model.generate_content(prompt)

        if response and hasattr(response, "text") and response.text.strip():
            explanation = response.text.strip()
            explanation = re.sub(r"^```|```$", "", explanation).strip()
            return explanation
        else:
            return default_explanation

    except Exception as e:
        print("Error generating explanation:", e)
        return f"Error generating explanation: {str(e)}"
