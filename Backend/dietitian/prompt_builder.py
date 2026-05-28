def generate_prompt(user_data: dict, day: int = 1) -> str:
    """Generate a strict per-day diet prompt for the LLM.

    This prompt asks the model to return a single-day JSON object (in the 'plan' array)
    containing all meals and fields. It includes a compact example to make the schema
    and required keys unambiguous.
    """
    return f'''
You are a certified Indian Clinical Dietitian.
Return a STRICT JSON object containing a single key "plan" whose value is an array with ONE entry for day {day}.
Do NOT include any text outside the JSON. Respond with VALID JSON only.

Rules (must follow):
- Use Indian vegetarian foods.
- Do not include any markdown, headings, or explanatory text — only JSON.
- Include these meal keys in the day's "meals": "breakfast", "lunch", "dinner", "snack1", "snack2".
- For each meal provide: item, calories (integer), ingredients (array), nutrients (object with protein/carbs/fats/fiber as grams or numbers),
  prep_time, cook_time, total_time, skill_level, servings (integer), recommended_time, tags (array), allergens (array), alternatives (array), hydration_tip (string), instructions (array).
- Provide a shopping_list (array of strings) for that day, and fill reasonable quantities where possible.
- If you cannot calculate exact vitamins/minerals, estimate calories and macro grams (protein/carbs/fats/fiber) reasonably.
- IMPORTANT: Ensure VARIETY across days. For day {day}, vary recipes, ingredients, and meal types from previous days. Avoid repeating the same meals or similar items. For example:
  - Day 1: Focus on grains and legumes (e.g., upma, dal, khichdi).
  - Day 2: Introduce variety with different vegetables, spices, or cooking methods (e.g., stir-fries, salads, yogurt-based dishes).
  - Day 3: Include more diverse options like stuffed vegetables, soups, or different grains (e.g., quinoa, millet).
  - Rotate snacks and ensure no two days have identical or very similar meal items.

User data:
- Age: {user_data.get('age', 'N/A')}
- Gender: {user_data.get('gender', 'N/A')}
- Current Weight: {user_data.get('weight_kg', 'N/A')} kg
- Goal Weight: {user_data.get('goal', 'N/A')}
- Allergies/Restrictions: {user_data.get('restrictions', [])}
- Diet Type: {user_data.get('diet_type', 'N/A')}

Example output (one-day minimal example):
{{
  "plan": [
    {{
      "day": {day},
      "meals": {{
        "breakfast": {{"item":"Oats Upma","calories":250,"ingredients":["oats","carrot","peas"],"nutrients":{{"protein":"8g","carbs":"35g","fats":"6g","fiber":"5g"}},"prep_time":"10 min","cook_time":"15 min","total_time":"25 min","skill_level":"easy","servings":1,"recommended_time":"8:00 AM","tags":["vegetarian","high-fiber"],"allergens":[],"alternatives":["poha"],"hydration_tip":"Drink a glass of water before breakfast.","instructions":["Cook oats with vegetables and spices."]}},
        "lunch": {{"item":"Dal with brown rice","calories":450,"ingredients":["moong dal","brown rice"],"nutrients":{{"protein":"18g","carbs":"60g","fats":"8g","fiber":"8g"}},"prep_time":"15 min","cook_time":"25 min","total_time":"40 min","skill_level":"easy","servings":1,"recommended_time":"1:00 PM","tags":["balanced"],"allergens":[],"alternatives":["khichdi"],"hydration_tip":"Drink water after lunch.","instructions":["Cook rice and dal; serve with salad."]}},
        "dinner": {{"item":"Vegetable khichdi with curd","calories":350,"ingredients":["rice","moong dal","vegetables"],"nutrients":{{"protein":"15g","carbs":"45g","fats":"7g","fiber":"5g"}},"prep_time":"10 min","cook_time":"20 min","total_time":"30 min","skill_level":"easy","servings":1,"recommended_time":"8:00 PM","tags":["light"],"allergens":[],"alternatives":["upma"],"hydration_tip":"Avoid heavy drinks before bed.","instructions":["Cook khichdi and serve with curd."]}},
        "snack1": {{"item":"Fruit salad","calories":120,"ingredients":["apple","banana"],"nutrients":{{"protein":"2g","carbs":"25g","fats":"1g","fiber":"4g"}},"prep_time":"5 min","cook_time":"0 min","total_time":"5 min","skill_level":"easy","servings":1,"recommended_time":"11:00 AM","tags":["fiber-rich"],"allergens":[],"alternatives":["smoothie"],"hydration_tip":"Drink water before snack.","instructions":["Chop fruits and mix."]}},
        "snack2": {{"item":"Green tea and roasted chana","calories":100,"ingredients":["green tea","roasted chana"],"nutrients":{{"protein":"6g","carbs":"10g","fats":"2g","fiber":"3g"}},"prep_time":"2 min","cook_time":"0 min","total_time":"2 min","skill_level":"easy","servings":1,"recommended_time":"5:00 PM","tags":["low-fat"],"allergens":[],"alternatives":["nuts"],"hydration_tip":"Drink water with snack.","instructions":["Serve tea and roasted chana."]}}
      }},
      "shopping_list": ["oats","brown rice","moong dal","vegetables","fruits"],
      "weekly_summary": {{"total_calories":1200,"average_calories":400,"macro_balance":{{"protein":"43g","carbs":"140g","fats":"21g","fiber":"22g"}}}},
      "daily_tip": "Stay hydrated and control portions."
    }}
  ]
}}
'''

def normalize_schema(plan: dict) -> dict:
  """Basic normalizer that ensures keys exist and de-duplicates shopping list items.
  This lightweight helper returns a predictable dict shape for downstream code.
  """
  if not isinstance(plan, dict):
    return {"plan": [], "shopping_list": [], "weekly_summary": {}, "daily_tip": ""}

  normalized = {}
  normalized["plan"] = plan.get("plan", []) if isinstance(plan.get("plan", []), list) else []
  shopping = plan.get("shopping_list", []) if isinstance(plan.get("shopping_list", []), list) else []
  seen = set()
  deduped = []
  for item in shopping:
    if item not in seen:
      seen.add(item)
      deduped.append(item)
  normalized["shopping_list"] = deduped
  normalized["weekly_summary"] = plan.get("weekly_summary", {}) if isinstance(plan.get("weekly_summary", {}), dict) else {}
  normalized["daily_tip"] = plan.get("daily_tip", "")
  return normalized
