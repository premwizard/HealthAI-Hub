from functools import wraps
from flask import request, jsonify
from auth.utils import verify_token  # a function you should implement

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = request.headers.get("Authorization")
        if not token:
            return jsonify({"error": "Unauthorized. Missing token."}), 401
        
        # verify_token should return user_id or False
        user_id = verify_token(token)
        if not user_id:
            return jsonify({"error": "Unauthorized. Invalid token."}), 401
        
        # optionally, attach user_id to request context
        request.user_id = user_id

        return f(*args, **kwargs)
    return decorated_function
