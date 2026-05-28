from functools import wraps
from flask import request, jsonify, g

# Use the shared auth verification utility
from auth.utils import verify_token


def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Try multiple common locations for the token
        auth_header = request.headers.get("Authorization")
        token = None

        if auth_header:
            # Accept 'Bearer <token>' or just the token
            parts = auth_header.split()
            if len(parts) == 2 and parts[0].lower() == "bearer":
                token = parts[1]
            else:
                token = parts[-1]

        # fallback header
        if not token:
            token = request.headers.get("x-access-token")

        # fallback query param
        if not token:
            token = request.args.get("token")

        # fallback JSON body
        if not token and request.is_json:
            token = request.get_json(silent=True) and request.get_json().get("token")

        # fallback cookie
        if not token:
            token = request.cookies.get("token")

        if not token:
            return jsonify({"error": "Unauthorized. Please provide a token."}), 401

        # verify_token returns decoded payload or None
        decoded = verify_token(token)
        if not decoded:
            return jsonify({"error": "Unauthorized. Invalid or expired token."}), 401

        # attach user info for route handlers if needed
        g.user = decoded

        return f(*args, **kwargs)

    return decorated_function
