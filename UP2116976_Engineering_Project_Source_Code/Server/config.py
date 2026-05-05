import os
from datetime import timedelta

class Config:
    
    # session encryption and security
    SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
    
    # MongoDB connection settings
    MONGO_URI = os.environ.get('MONGO_URI', 'mongodb+srv://maxjewellDB:SWAZjqn7JNAUzktt@climbingwebapp.wqqbtkk.mongodb.net/?appName=climbingWebapp')
    DATABASE_NAME = 'climbing_webapp'

    BCRYPT_LOG_ROUNDS = 12
    
    # Session config
    PERMANENT_SESSION_LIFETIME = timedelta(days=7)
    SESSION_COOKIE_SECURE = False  
    SESSION_COOKIE_HTTPONLY = True  
    SESSION_COOKIE_SAMESITE = 'Lax'  # CSRF protection
