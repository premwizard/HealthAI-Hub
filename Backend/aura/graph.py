def save_event(token_payload, context, prediction):
    # This would normally store data in DB
    print("🧠 Saved event:", {
        "user": token_payload,
        "context": context,
        "prediction": prediction
    })
