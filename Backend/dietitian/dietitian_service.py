import os
import re
import json
from .prompt_builder import generate_prompt, normalize_schema
from clone.services.llm_client import run_llm


def safe_parse_json(raw_text: str) -> dict:
    """Extract JSON safely from LLM output."""
    if not raw_text:
        return {}
    # Remove code block markers
    cleaned = re.sub(r"```[a-zA-Z0-9]*", "", raw_text)
    cleaned = cleaned.replace("```", "")
    # Extract first {...} or [...]
    match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", cleaned, flags=re.DOTALL)
    if not match:
        return {}
    try:
        return json.loads(match.group(1))
    except json.JSONDecodeError as e:
        print("❌ JSON parsing error:", e)
        return {}


def generate_meal_plan_gemini(user_data: dict) -> dict:
    """
    Generate multi-day Indian vegetarian meal plan using Gemini API (phi3-large).
    Combines all days into a single API call for better structured output.
    """
    days = user_data.get("days", 3)
    final_plan = {"plan": [], "shopping_list": [], "weekly_summary": {}, "daily_tip": ""}

    # Use per-day generation strategy to reduce token load and truncation risk.
    aggregated_shopping = []
    plan_entries = []

    for day_idx in range(1, days + 1):
        per_prompt = generate_prompt(user_data, day_idx) + (
            f"\n\nIMPORTANT: Return ONLY a JSON object with a single 'plan' array containing ONE entry for day {day_idx}. "
            "Do not include other days. Respond with STRICT JSON only, no extra text."
        )

        ok_day, raw_day, parsed_day = run_llm(per_prompt, max_tokens=2000, temperature=0.1, timeout_seconds=45, max_retries=3)
        print(f"🤖 Day {day_idx} call OK={ok_day}")

        entry = None
        shopping_for_day = []
        if ok_day and parsed_day:
            # parsed_day may be {'plan': [...]} or a direct day entry
            if isinstance(parsed_day.get("plan"), list) and len(parsed_day.get("plan")) > 0:
                entry = parsed_day.get("plan")[0]
            elif isinstance(parsed_day, dict) and parsed_day.get("day") is not None:
                entry = parsed_day
            else:
                # try to coerce a dict into day entry
                if isinstance(parsed_day, dict):
                    entry = {"day": day_idx, "meals": parsed_day.get("meals", parsed_day)}

            shopping_for_day = parsed_day.get("shopping_list", []) if isinstance(parsed_day, dict) else []

        if not entry:
            # richer fallback single-day plan that varies by day to avoid identical repeats
            breakfast_options = [
                ("Oats Upma", 300, ["oats", "vegetables"]),
                ("Poha with peas", 320, ["poha", "peas", "peanuts"]),
                ("Idli with sambar", 350, ["idli", "sambar", "vegetables"]),
            ]
            lunch_options = [
                ("Dal with brown rice", 450, ["dal", "brown rice", "salad"]),
                ("Rajma chawal", 500, ["rajma", "rice", "salad"]),
                ("Chickpea curry with millet", 470, ["chickpea", "millet", "greens"]),
            ]
            dinner_options = [
                ("Vegetable khichdi", 350, ["rice", "dal", "vegetables"]),
                ("Vegetable stir-fry with quinoa", 360, ["quinoa", "vegetables", "soy"]),
                ("Mixed vegetable soup with multigrain toast", 340, ["vegetables", "bread"]),
            ]
            snack1_options = [
                ("Fruit salad", 120, ["apple", "banana"]),
                ("Yogurt with nuts", 150, ["yogurt", "nuts"]),
                ("Roasted makhana", 110, ["makhana"]),
            ]
            snack2_options = [
                ("Green tea and roasted chana", 100, ["green tea", "roasted chana"]),
                ("Buttermilk and roasted peanuts", 120, ["buttermilk", "peanuts"]),
                ("Cucumber slices with chaat masala", 80, ["cucumber"]),
            ]

            b = breakfast_options[(day_idx - 1) % len(breakfast_options)]
            l = lunch_options[(day_idx - 1) % len(lunch_options)]
            d = dinner_options[(day_idx - 1) % len(dinner_options)]
            s1 = snack1_options[(day_idx - 1) % len(snack1_options)]
            s2 = snack2_options[(day_idx - 1) % len(snack2_options)]

            entry = {
                "day": day_idx,
                "meals": {
                    "breakfast": {"item": b[0], "calories": b[1], "ingredients": b[2], "nutrients": {"protein": "8g","carbs": "40g","fats": "6g","fiber": "5g"}, "prep_time": "10 min", "cook_time": "15 min", "total_time": "25 min", "skill_level": "easy", "servings": 1, "recommended_time": "8:00 AM", "tags": ["vegetarian"], "allergens": [], "alternatives": [], "hydration_tip": "Drink water before breakfast", "instructions": ["Cook as per recipe"]},
                    "lunch": {"item": l[0], "calories": l[1], "ingredients": l[2], "nutrients": {"protein": "18g","carbs": "60g","fats": "8g","fiber": "8g"}, "prep_time": "15 min", "cook_time": "25 min", "total_time": "40 min", "skill_level": "easy", "servings": 1, "recommended_time": "1:00 PM", "tags": ["balanced"], "allergens": [], "alternatives": [], "hydration_tip": "Drink water after lunch", "instructions": ["Cook rice and dal"]},
                    "dinner": {"item": d[0], "calories": d[1], "ingredients": d[2], "nutrients": {"protein": "15g","carbs": "45g","fats": "7g","fiber": "5g"}, "prep_time": "10 min", "cook_time": "20 min", "total_time": "30 min", "skill_level": "easy", "servings": 1, "recommended_time": "8:00 PM", "tags": ["light"], "allergens": [], "alternatives": [], "hydration_tip": "Avoid heavy drinks before bed", "instructions": ["Cook as per recipe"]},
                    "snack1": {"item": s1[0], "calories": s1[1], "ingredients": s1[2], "nutrients": {"protein": "2g","carbs": "25g","fats": "1g","fiber": "4g"}, "prep_time": "5 min", "cook_time": "0 min", "total_time": "5 min", "skill_level": "easy", "servings": 1, "recommended_time": "11:00 AM", "tags": ["fiber-rich"], "allergens": [], "alternatives": [], "hydration_tip": "Drink water before snack", "instructions": ["Prepare and serve"]},
                    "snack2": {"item": s2[0], "calories": s2[1], "ingredients": s2[2], "nutrients": {"protein": "6g","carbs": "10g","fats": "2g","fiber": "3g"}, "prep_time": "2 min", "cook_time": "0 min", "total_time": "2 min", "skill_level": "easy", "servings": 1, "recommended_time": "5:00 PM", "tags": ["low-fat"], "allergens": [], "alternatives": [], "hydration_tip": "Drink water with snack", "instructions": ["Serve"]}
                }
            }
            shopping_for_day = list({*b[2], *l[2], *d[2], *s1[2], *s2[2]})

        plan_entries.append(entry)
        for it in shopping_for_day:
            if it and it not in aggregated_shopping:
                aggregated_shopping.append(it)

    final_plan["plan"] = plan_entries
    final_plan["shopping_list"] = aggregated_shopping

    # After per-day generation, ask model to create weekly summary & daily_tip
    try:
        summary_prompt = (
            "Given the following plan JSON, RETURN ONLY a JSON object with keys 'weekly_summary' and 'daily_tip' and 'shopping_list' if available. "
            "Do not include the full plan again. Respond with STRICT JSON only.\n\n" + json.dumps({"plan": final_plan["plan"]})
        )
        ok_sum, raw_sum, parsed_sum = run_llm(summary_prompt, max_tokens=1000, temperature=0.1, timeout_seconds=30, max_retries=2)
        if ok_sum and parsed_sum:
            if parsed_sum.get("weekly_summary"):
                final_plan["weekly_summary"] = parsed_sum.get("weekly_summary")
            if parsed_sum.get("daily_tip"):
                final_plan["daily_tip"] = parsed_sum.get("daily_tip")
            for item in parsed_sum.get("shopping_list", []):
                if item not in final_plan["shopping_list"]:
                    final_plan["shopping_list"].append(item)
    except Exception as e:
        print("⚠️ Failed to generate weekly summary from LLM:", e)

    # If still incomplete (or parsing produced only minimal entries), generate per-day and aggregate
    def is_plan_complete(plan_list, required_days):
        try:
            if not isinstance(plan_list, list):
                return False
            if len(plan_list) < required_days:
                return False
            # check each day has at least one meal
            for entry in plan_list:
                if not isinstance(entry, dict):
                    return False
                meals = entry.get("meals")
                if not meals or not isinstance(meals, dict) or len(meals) == 0:
                    return False
            return True
        except Exception:
            return False

    if not is_plan_complete(final_plan["plan"], days):
        # Build per-day prompts to reduce chance of truncation
        per_day_plans = []
        aggregated_shopping = list(final_plan.get("shopping_list", []))

        for day_idx in range(1, days + 1):
            # include explicit day to encourage variation per day
            per_prompt = generate_prompt(user_data, day_idx) + (
                f"\n\nIMPORTANT: Return ONLY a JSON object with a single 'plan' array containing ONE entry for day {day_idx}. "
                "Do not include other days. Respond with STRICT JSON only, no extra text."
            )
            ok_day, raw_day, parsed_day = run_llm(per_prompt, max_tokens=2000, temperature=0.2, timeout_seconds=45, max_retries=3)
            if ok_day and parsed_day:
                # parsed_day may either be {'plan': [...]} or a single dict with day entry
                if isinstance(parsed_day.get("plan"), list) and len(parsed_day.get("plan")) > 0:
                    entry = parsed_day.get("plan")[0]
                else:
                    # try to interpret parsed_day as a day entry
                    entry = parsed_day

                # ensure day index correctness
                if isinstance(entry, dict) and entry.get("day") is None:
                    entry["day"] = day_idx

                per_day_plans.append(entry)

                # merge shopping list
                for item in parsed_day.get("shopping_list", []):
                    if item not in aggregated_shopping:
                        aggregated_shopping.append(item)

        # replace plan with per-day plans if we collected any
        if per_day_plans:
            final_plan["plan"] = per_day_plans
            final_plan["shopping_list"] = aggregated_shopping

            # Ask model to create weekly summary & daily_tip from aggregated plan
            summary_prompt = (
                "Given the following plan JSON, RETURN ONLY a JSON object with keys 'weekly_summary' and 'daily_tip' and 'shopping_list' if available. "
                "Do not include the full plan again. Respond with STRICT JSON only.\n\n" + json.dumps({"plan": final_plan["plan"]})
            )
            ok_sum, raw_sum, parsed_sum = run_llm(summary_prompt, max_tokens=1000, temperature=0.2, timeout_seconds=30, max_retries=2)
            if ok_sum and parsed_sum:
                if parsed_sum.get("weekly_summary"):
                    final_plan["weekly_summary"] = parsed_sum.get("weekly_summary")
                if parsed_sum.get("daily_tip"):
                    final_plan["daily_tip"] = parsed_sum.get("daily_tip")
                # merge any additional shopping items
                for item in parsed_sum.get("shopping_list", []):
                    if item not in final_plan["shopping_list"]:
                        final_plan["shopping_list"].append(item)

    # Post-process: enforce expected schema for each day and fill sensible defaults
    def enforce_plan_schema(plan_obj, required_days):
        meal_keys = ["breakfast", "lunch", "dinner", "snack1", "snack2"]

        # Ensure plan is a list
        plan_list = plan_obj.get("plan", []) if isinstance(plan_obj.get("plan", []), list) else []

        # Make sure days are present and ordered
        normalized_days = []
        for i in range(1, required_days + 1):
            # try to find existing entry for day i
            found = None
            for entry in plan_list:
                try:
                    if int(entry.get("day", -1)) == i:
                        found = entry
                        break
                except Exception:
                    continue

            if not found:
                found = {"day": i, "meals": {}}

            # ensure meals dict and each meal key present with defaults
            meals = found.get("meals") if isinstance(found.get("meals"), dict) else {}
            for mk in meal_keys:
                if mk not in meals or not isinstance(meals.get(mk), dict):
                    meals[mk] = {
                        "item": "Not provided",
                        "calories": 0,
                        "ingredients": [],
                        "nutrients": {},
                        "instructions": [],
                        "prep_time": "",
                        "cook_time": "",
                        "total_time": "",
                        "skill_level": "easy",
                        "servings": 1,
                        "recommended_time": "",
                        "tags": [],
                        "allergens": [],
                        "alternatives": [],
                        "hydration_tip": "",
                    }

            found["meals"] = meals
            # ensure day numeric
            try:
                found["day"] = int(found.get("day", i))
            except Exception:
                found["day"] = i

            normalized_days.append(found)

        plan_obj["plan"] = normalized_days

        # Normalize shopping list
        shopping = plan_obj.get("shopping_list", []) if isinstance(plan_obj.get("shopping_list", []), list) else []
        dedup = []
        seen = set()
        for it in shopping:
            s = str(it).strip()
            if not s:
                continue
            if s.lower() not in seen:
                seen.add(s.lower())
                dedup.append(s)
        plan_obj["shopping_list"] = dedup

        # Compute weekly summary if missing or incomplete
        weekly_raw = plan_obj.get("weekly_summary")
        weekly = weekly_raw if isinstance(weekly_raw, dict) else {}
        # sum calories across all meals
        total_cal = 0
        macro_defaults = {"protein": 0, "carbs": 0, "fats": 0, "fiber": 0}
        for d in plan_obj["plan"]:
            meals = d.get("meals", {})
            for mk in meal_keys:
                m = meals.get(mk, {})
                try:
                    total_cal += int(m.get("calories", 0) or 0)
                except Exception:
                    try:
                        total_cal += int(float(m.get("calories", 0)))
                    except Exception:
                        pass

                # attempt to aggregate macros if provided as numbers or strings like '10g'
                nutrients = m.get("nutrients") or {}
                if isinstance(nutrients, dict):
                    for k in ["protein", "carbs", "fats", "fiber"]:
                        v = nutrients.get(k)
                        if v is None:
                            continue
                        try:
                            if isinstance(v, str) and v.strip().endswith("g"):
                                macro_defaults[k] += float(v.strip()[:-1])
                            else:
                                macro_defaults[k] += float(v)
                        except Exception:
                            continue

        days_count = required_days if required_days > 0 else max(1, len(plan_obj.get("plan", [])))
        # Ensure weekly is a dict
        if not isinstance(weekly, dict):
            weekly = {}

        weekly["total_calories"] = weekly.get("total_calories", total_cal)
        weekly["average_calories"] = weekly.get("average_calories", int(total_cal / days_count) if days_count else 0)
        # ensure macro_balance is a dict
        mb_raw = weekly.get("macro_balance")
        mb = mb_raw if isinstance(mb_raw, dict) else {}
        mb["protein"] = mb.get("protein", f"{int(macro_defaults['protein'])}g")
        mb["carbs"] = mb.get("carbs", f"{int(macro_defaults['carbs'])}g")
        mb["fats"] = mb.get("fats", f"{int(macro_defaults['fats'])}g")
        mb["fiber"] = mb.get("fiber", f"{int(macro_defaults['fiber'])}g")
        weekly["macro_balance"] = mb
        plan_obj["weekly_summary"] = weekly

        # daily tip fallback
        plan_obj["daily_tip"] = plan_obj.get("daily_tip") or "Stay hydrated and follow portion control."

        return plan_obj

    final_plan = enforce_plan_schema(final_plan, days)

    return normalize_schema(final_plan)

def adjust_meal_plan_for_workout(user_profile: dict, workout_summary: dict) -> dict:
    """
    Simple helper to suggest dietary adjustments based on a workout summary.
    workout_summary: { type, duration_min, calories_burned, notes }
    Returns a small recommendation payload the fitness coach can forward to frontend or store.
    """
    try:
        calories = workout_summary.get('calories_burned') or 0
        duration = workout_summary.get('duration_min') or 0
        recs = []
        if calories >= 300 or duration >= 40:
            recs.append('Post-workout: prioritize protein and hydration (protein-rich dinner, electrolyte drink)')
        elif duration > 20 and calories >= 150:
            recs.append('Recovery snack recommended: yogurt or nuts within 60 minutes')

        # If user weight or goal provided, offer specific suggestion
        goal = (user_profile or {}).get('goal')
        if goal == 'muscle_gain':
            recs.append('Increase daily protein target by ~10-15g on heavy training days')
        if goal == 'weight_loss' and calories > 400:
            recs.append('Consider a light cardio follow-up or a small deficit in next meal')

        return {'ok': True, 'recommendations': recs, 'workout_summary': {'calories': calories, 'duration_min': duration}}
    except Exception as e:
        return {'ok': False, 'error': str(e)}
