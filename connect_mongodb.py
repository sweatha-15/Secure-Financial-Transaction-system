# from dotenv import load_dotenv
# import os
# from pymongo import MongoClient

# # Load environment variables from the .env file
# load_dotenv()

# # Access MongoDB connection details from environment variables
# mongodb_uri = f"mongodb://{os.getenv('DB_USER')}:{os.getenv('DB_PASS')}@{os.getenv('DB_HOST')}:{os.getenv('DB_PORT')}/{os.getenv('DB_NAME')}"

# # Connect to MongoDB
# try:
#     client = MongoClient(mongodb_uri)
#     db = client[os.getenv('DB_NAME')]  # Access the database
#     print(f"Successfully connected to database: {os.getenv('DB_NAME')}")
# except Exception as e:
#     print(f"Error connecting to MongoDB: {e}")

from dotenv import load_dotenv
import os
from pymongo import MongoClient

# Load environment variables from .env file
load_dotenv()

# Access MongoDB URI from environment variables
mongodb_uri = os.getenv("MONGODB_URI")

# Connect to MongoDB
try:
    client = MongoClient(mongodb_uri)
    db = client.get_database('BankTransaction')  # Explicitly define the database
    print(f"Successfully connected to MongoDB.")
except Exception as e:
    print(f"Error connecting to MongoDB: {e}")
