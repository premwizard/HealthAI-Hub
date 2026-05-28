# auth/token_decorator.py
from functools import wraps
from flask import request, jsonify
from .utils import verify_token  # your existing utils.py

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        # Allow CORS preflight requests to pass without requiring a token
        if request.method == 'OPTIONS':
            # Return an empty OK response for preflight; Flask-CORS will add the proper headers
            return jsonify({}), 200

        token = request.headers.get("Authorization")
        if not token:
            return jsonify({"error": "Token is missing"}), 401

        # Remove 'Bearer ' prefix if present
        if token.startswith("Bearer "):
            token = token[7:]

        decoded = verify_token(token)
        if not decoded:
            return jsonify({"error": "Invalid or expired token"}), 401

        return f(decoded, *args, **kwargs)  # decoded contains {"email": "..."}
    return decorated
