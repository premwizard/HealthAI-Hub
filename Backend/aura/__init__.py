from flask import Blueprint

aura_bp = Blueprint("aura", __name__)

from . import aura_routes
