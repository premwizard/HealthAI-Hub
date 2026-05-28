import sys
import os
from flask import Flask
from flask_cors import CORS
from config import Config

# Add project root to sys.path
PROJECT_ROOT = os.path.dirname(os.path.abspath(__file__))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

# Import Blueprints
from auth.auth_routes import auth_bp
from chatbot.chatbot_routes import chatbot_bp
from clone.clone_routes import clone_bp
from dietitian.dietitian_routes import dietitian_bp
from aura.aura_routes import aura_bp
from user_profile.routes import profile_bp
from appointments.appointments_routes import appointments_bp
from records.records_routes import records_bp
from feedback.feedback_routes import feedback_bp
from history.history_routes import history_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    # Allow frontend dev server origin and Authorization header for token auth
    CORS(app, resources={r"/api/*": {"origins": ["http://localhost:5173"]}}, supports_credentials=True,
        expose_headers=["Authorization"], allow_headers=["Content-Type", "Authorization"])

    # ✅ Register Blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(chatbot_bp, url_prefix="/api/chatbot")
    app.register_blueprint(clone_bp, url_prefix="/api/clone")
    app.register_blueprint(dietitian_bp, url_prefix="/api/diet")
    app.register_blueprint(aura_bp, url_prefix="/api/aura")
    app.register_blueprint(profile_bp, url_prefix="/api/profile")
    app.register_blueprint(appointments_bp, url_prefix="/api/appointments")
    app.register_blueprint(records_bp, url_prefix="/api/records")
    app.register_blueprint(feedback_bp, url_prefix="/api/feedback")
    app.register_blueprint(history_bp, url_prefix="/api/history")
    # app.register_blueprint(symptoms_bp, url_prefix="/api/symptoms")  # Uncomment if ready

    # ✅ Health check endpoint
    @app.route("/")
    def home():
        return "✅ Unified Medical AI Backend is running successfully with full CORS support!"

    return app


if __name__ == "__main__":
    app = create_app()
    # ✅ Use consistent backend port — React calls http://localhost:5003
    app.run(host="0.0.0.0", port=5003, debug=Config.DEBUG)
