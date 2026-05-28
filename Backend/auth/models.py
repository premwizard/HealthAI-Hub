from common.db import db

users_collection = db["users"]

def create_user(user_data):
    """Insert new user into MongoDB"""
    return users_collection.insert_one(user_data)

def find_user_by_email(email):
    """Find user by email"""
    return users_collection.find_one({"email": email})
