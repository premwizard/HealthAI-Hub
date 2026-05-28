from pymongo import MongoClient
from config import Config

# Create MongoDB client
client = MongoClient(Config.MONGO_URI)

# Select main database
db = client.get_database()

# Example collections (optional — you can add more later)
users_collection = db["users"]
chatbot_logs = db["chatbot_logs"]
diet_plans = db["diet_plans"]
symptom_records = db["symptom_records"]
