# services/risk.py
from typing import Tuple
import re

def parse_bp(bp_str: str) -> Tuple[int,int]:
    try:
        s = re.findall(r"\d+", bp_str)
        if len(s) >= 2:
            return int(s[0]), int(s[1])
    except:
        pass
    return (0,0)

def compute_risk(profile: dict, current_vitals: dict) -> dict:
    """
    Lightweight hybrid risk scoring. Returns dict with numeric score and level.
    """
    score = 0
    reasons = []

    # --- Normalize values ---
    try:
        age = int(profile.get("age", 0))
    except (ValueError, TypeError):
        age = 0

    try:
        weight = int(profile.get("weight", 0))
    except (ValueError, TypeError):
        weight = 0

    # --- Age-based scoring ---
    if age >= 65:
        score += 20
        reasons.append("Older age (65+)")
    elif age >= 40:
        score += 10
        reasons.append("Middle age (40+)")

    # BP
    bp = current_vitals.get("bp", "")
    s, d = parse_bp(bp)
    if s >= 140 or d >= 90:
        score += 30
        reasons.append("high_bp")
    elif s >= 130 or d >= 80:
        score += 15
        reasons.append("elevated_bp")

    # sleep
    sleep_hours = profile.get("lifestyle", {}).get("sleep_hours_per_night", profile.get("sleep_hours"))
    if sleep_hours is None:
        sleep_hours = 7
    if sleep_hours < 6:
        score += 15
        reasons.append("poor_sleep")

    # stress
    stress = profile.get("lifestyle", {}).get("stress_level", "").lower()
    if stress == "high":
        score += 20
        reasons.append("high_stress")
    elif stress == "medium":
        score += 10

    # bmi
    weight = profile.get("weight_kg")
    height_cm = profile.get("height_cm")
    if weight and height_cm:
        try:
            h = height_cm / 100.0
            bmi = weight / (h*h)
            if bmi >= 30:
                score += 20
                reasons.append("obesity")
            elif bmi >= 25:
                score += 10
                reasons.append("overweight")
        except:
            pass

    # normalize
    score = max(0, min(100, score))
    if score < 25:
        level = "low"
    elif score < 60:
        level = "medium"
    else:
        level = "high"

    # confidence estimation for risk (simple heuristic)
    confidence = 80 if reasons else 50

    return {
        "risk_score": score,
        "risk_level": level,
        "risk_reasons": reasons,
        "risk_confidence": confidence
    }
