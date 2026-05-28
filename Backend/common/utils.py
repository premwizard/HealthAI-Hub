import datetime
from flask import jsonify

def success_response(data=None, message="Success"):
    """Return a standard success JSON response."""
    return jsonify({
        "status": "success",
        "message": message,
        "data": data
    }), 200

def error_response(message="Something went wrong", status_code=400):
    """Return a standard error JSON response."""
    return jsonify({
        "status": "error",
        "message": message
    }), status_code

def current_timestamp():
    """Return current timestamp (ISO format)."""
    return datetime.datetime.utcnow().isoformat()
