from dotenv import load_dotenv
import os
from pymongo import MongoClient

# Load environment variables from the .env file
load_dotenv()

# Access MongoDB URI from environment variables
mongodb_uri = os.getenv("MONGODB_URI")

# Connect to MongoDB
try:
    client = MongoClient(mongodb_uri)  # Use the full URI for local MongoDB
    db = client.get_database('BankTransaction')  # Explicitly define the database
    print(f"Successfully connected to database: BankTransaction")
except Exception as e:
    print(f"Error connecting to MongoDB: {e}")