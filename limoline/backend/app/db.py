from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from .config import settings

client = AsyncIOMotorClient(settings.mongodb_url, serverSelectionTimeoutMS=3000)
db: AsyncIOMotorDatabase = client[settings.mongodb_db]
