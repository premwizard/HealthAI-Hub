import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    # Secret Key for sessions or JWT

    REFRESH_SECRET_KEY = os.environ.get("REFRESH_SECRET_KEY") or "supersecretrefreshkey"
    
    SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key")

    # MongoDB Connection
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/health_ai")

    # Common Gemini / LLaMA / API Key for all services
    COMMON_API_KEY = os.getenv("GOOGLE_API_KEY", "")

    # Debug mode toggle
    DEBUG = os.getenv("DEBUG", "True").lower() == "true"
