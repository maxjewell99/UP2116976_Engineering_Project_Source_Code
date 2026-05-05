from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
from config import Config


COLLECTION_USERS = 'users'
COLLECTION_USER_GOALS = 'user_goals'
COLLECTION_SESSIONS = 'sessions'
COLLECTION_ROUTES = 'routes'


# Global MongoDB client and database instances
mongoClient = None
database = None


def initialiseDatabase():

    # MongoDB connection, tested and database name is taken
    
    global mongoClient, database
    
    try:
        mongoClient = MongoClient(Config.MONGO_URI)
        mongoClient.admin.command('ping')
        database = mongoClient[Config.DATABASE_NAME]
        
        print(f"Connected to db: {Config.DATABASE_NAME}")
        return database
        
    except ConnectionFailure as error:
        print(f"Failed to connect to db: {error}")
        return None


def getDatabase():
    
    global database
    
    if database is None:
        database = initialiseDatabase()
    
    return database


def getCollection(collectionName):

    # Returns collection based on parameter

    db = getDatabase()
    if db is not None:
        return db[collectionName]
    return None


def getSessionRoutes(sessionId):

    # Returns all routes in a session by using a specified sessionId

    try:
        routesCollection = getCollection(COLLECTION_ROUTES)
        
        if routesCollection is None:
            return []
        
        # Uses find to get all routes with the sessionId, puts into list
        routes = list(routesCollection.find({'sessionId': sessionId}))
        
        # Loops through routes and puts each into a dictionary 
        formattedRoutes = []
        
        for route in routes:
            formattedRoutes.append({
                'routeName': route.get('routeName'),
                'gradeStyle': route.get('gradeStyle'),
                'grade': route.get('grade'),
                'attempts': route.get('attempts'),
                'climbStyle': route.get('climbStyle')
            })
        
        return formattedRoutes
        
    except Exception as error:
        print(f"Get session routes error: {error}")
        return []

