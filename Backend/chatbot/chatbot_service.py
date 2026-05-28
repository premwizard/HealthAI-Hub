import logging
import google.generativeai as genai
from config import Config

# ---------------- CONFIG ----------------
GEMINI_MODEL = "models/gemini-2.5-flash"

# Initialize logger
logger = logging.getLogger("medical_chatbot_gemini")
logger.setLevel(logging.INFO)
if not logger.handlers:
    # Optional: add console handler if none exists
    ch = logging.StreamHandler()
    formatter = logging.Formatter("%(asctime)s - %(levelname)s - %(message)s")
    ch.setFormatter(formatter)
    logger.addHandler(ch)

# ---------------- GEMINI SETUP ----------------
# Use the common API key from Config
if not Config.COMMON_API_KEY:
    raise ValueError("❌ Missing COMMON_API_KEY in config.py or .env")

genai.configure(api_key=Config.COMMON_API_KEY)

# ---------------- GEMINI CHAT FUNCTION ----------------
def run_gemini_chat(history, system_prompt=None):
    """
    Run Gemini chat with history and optional system prompt.
    Returns (success: bool, reply: str)
    """
    try:
        model = genai.GenerativeModel(GEMINI_MODEL)

        conversation = ""
        if system_prompt:
            conversation += f"System: {system_prompt}\n\n"
        for role, msg in history:
            conversation += f"{role.capitalize()}: {msg}\n"
        conversation += "Assistant:"

        response = model.generate_content(conversation)

        if not response or not getattr(response, "text", None):
            logger.warning("Gemini returned empty output.")
            return False, "❌ Gemini returned empty output."

        return True, response.text.strip()

    except Exception as e:
        logger.exception("Gemini API error")
        return False, f"❌ LLM Error: {str(e)}"
