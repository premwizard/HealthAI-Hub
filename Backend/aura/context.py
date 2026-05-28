def analyze_text_context(data):
    context = ""
    if data.get("text"):
        context += f"User text: {data['text']}\n"
    if data.get("voice"):
        context += "Voice note provided (base64 audio)\n"
    if data.get("image"):
        context += "User uploaded an image (base64 encoded)\n"
    if data.get("report"):
        context += "User provided a medical report\n"
    if data.get("daily_routine"):
        context += f"Daily routine: {data['daily_routine']}\n"
    if data.get("location"):
        context += f"Location: {data['location']}\n"

    return context.strip()
