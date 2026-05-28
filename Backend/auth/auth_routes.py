from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from .models import create_user, find_user_by_email
from .utils import generate_token, generate_refresh_token, verify_refresh_token
from common.utils import success_response, error_response
from common.db import db

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return error_response("All fields are required")

    # Check if user already exists
    existing_user = find_user_by_email(email)
    if existing_user:
        return error_response("Email already registered")

    # Hash password
    hashed_pw = generate_password_hash(password)

    user_data = {
        "name": name,
        "email": email,
        "password": hashed_pw,
    }

    create_user(user_data)
    return success_response(message="User registered successfully!")

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return error_response("Email and password required")

    user = find_user_by_email(email)
    if not user or not check_password_hash(user["password"], password):
        return error_response("Invalid email or password", 401)

    token = generate_token(email)
    refresh_token = generate_refresh_token(email)
    return success_response({
        "token": token, 
        "refreshToken": refresh_token, 
        "name": user["name"], 
        "email": user["email"]
    }, "Login successful!")

@auth_bp.route("/refresh", methods=["POST"])
def refresh():
    token = request.headers.get("Authorization")
    if not token:
        return error_response("Refresh token is missing", 401)
    
    # Extract token (assuming Bearer prefix)
    if token.startswith("Bearer "):
        token = token[7:]
    
    decoded = verify_refresh_token(token)
    if not decoded:
        return error_response("Invalid or expired refresh token", 401)
    
    email = decoded.get("email")
    new_token = generate_token(email)
    return success_response({"token": new_token}, "Token refreshed successfully!")
