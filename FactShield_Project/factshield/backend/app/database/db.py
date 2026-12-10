import asyncio
import logging
from app.config import settings

logger = logging.getLogger("factshield.db")

# In-memory database store for fallback mode when MongoDB is offline
class MemoryDB:
    def __init__(self):
        self.users = []
        self.verification_history = []
        self.claims = []
        self.sources = []

memory_db = MemoryDB()

try:
    from motor.motor_asyncio import AsyncIOMotorClient
    client = AsyncIOMotorClient(settings.MONGODB_URL, serverSelectionTimeoutMS=2000)
    db = client[settings.MONGODB_DB_NAME]
    use_mongodb = True
except Exception as e:
    logger.warning(f"MongoDB connection initialization deferred. Operating with in-memory fallback store: {e}")
    client = None
    db = None
    use_mongodb = False

async def get_database():
    if use_mongodb and client:
        try:
            await client.admin.command('ping')
            return db
        except Exception:
            pass
    return memory_db
