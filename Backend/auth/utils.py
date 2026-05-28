import jwt
import datetime
from config import Config

def generate_token(email):
    """Generate JWT access token for user (7 days)"""
    payload = {
        "email": email,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    token = jwt.encode(payload, Config.SECRET_KEY, algorithm="HS256")
    return token

def generate_refresh_token(email):
    """Generate JWT refresh token for user (30 days)"""
    payload = {
        "email": email,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=30)
    }
    token = jwt.encode(payload, Config.REFRESH_SECRET_KEY or Config.SECRET_KEY, algorithm="HS256")
    return token

def verify_token(token):
    """Verify JWT access token"""
    try:
        decoded = jwt.decode(token, Config.SECRET_KEY, algorithms=["HS256"])
        return decoded
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def verify_refresh_token(token):
    """Verify JWT refresh token"""
    try:
        decoded = jwt.decode(token, Config.REFRESH_SECRET_KEY or Config.SECRET_KEY, algorithms=["HS256"])
        return decoded
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None
