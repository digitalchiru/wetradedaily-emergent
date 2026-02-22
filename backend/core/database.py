from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
import logging
from .config import settings

logger = logging.getLogger(__name__)

class Database:
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None

db_instance = Database()

async def connect_to_mongo():
    """Connect to MongoDB and create indexes"""
    logger.info("Connecting to MongoDB...")
    db_instance.client = AsyncIOMotorClient(settings.MONGO_URL)
    db_instance.db = db_instance.client[settings.DB_NAME]
    
    # Create indexes for performance
    await create_indexes()
    logger.info("Connected to MongoDB successfully")

async def close_mongo_connection():
    """Close MongoDB connection"""
    logger.info("Closing MongoDB connection...")
    if db_instance.client:
        db_instance.client.close()
    logger.info("MongoDB connection closed")

async def create_indexes():
    """Create database indexes for optimal performance"""
    db = db_instance.db
    
    # Users collection indexes
    await db.users.create_index("user_id", unique=True)
    await db.users.create_index("email", unique=True)
    await db.users.create_index("role")
    await db.users.create_index("subscription_status")
    
    # Subscriptions collection indexes
    await db.subscriptions.create_index("user_id", unique=True)
    await db.subscriptions.create_index("status")
    await db.subscriptions.create_index("expires_at")
    
    # Audit logs indexes
    await db.audit_logs.create_index("user_id")
    await db.audit_logs.create_index("action")
    await db.audit_logs.create_index("timestamp")
    await db.audit_logs.create_index([("timestamp", -1)])
    
    # Activity logs indexes
    await db.activity_logs.create_index("user_id")
    await db.activity_logs.create_index("event_type")
    await db.activity_logs.create_index([("timestamp", -1)])
    
    # User preferences indexes
    await db.user_preferences.create_index("user_id", unique=True)
    
    logger.info("Database indexes created successfully")

def get_database() -> AsyncIOMotorDatabase:
    """Get database instance"""
    return db_instance.db
