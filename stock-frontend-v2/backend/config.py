import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # SQLite will use: stockiq.db (file-based, no separate DB server needed)
    DB_PATH = os.path.join(os.path.dirname(__file__), "stockiq.db")
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-12345")
    ALGORITHM = "HS256"
    ACCESS_TOKEN_EXPIRE_MINS = 60
