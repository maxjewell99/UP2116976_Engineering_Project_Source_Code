import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS # type: ignore
from datetime import datetime, timezone
from bson import ObjectId
from config import Config

from utils.db import initialiseDatabase, getCollection, COLLECTION_USERS, COLLECTION_SESSIONS, COLLECTION_ROUTES, getSessionRoutes
from utils.password import hashPassword, verifyPassword
from utils.metrics import calculateSessionMetrics, gradeValueMapping


# initialise Flask
clientDirectory = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'Client'))
app = Flask(__name__, static_folder=clientDirectory, static_url_path='')

# Load config settings
app.config.from_object(Config)
CORS(app)

# Initialise database connection
initialiseDatabase()


@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/api/signup', methods=['POST'])
def signup():

    # Retrieves JSON data from request, validates and checks against database
    # If valid, pword is hashed and user doc is inserted into db

    try:
        data = request.get_json()

        username = data.get('username', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')

        if not username or not email or not password:
            return jsonify({'error': 'Username, email, and password are required'}), 400

        if len(username) < 3:
            return jsonify({'error': 'Username must be at least 3 characters'}), 400

        if len(password) < 6:
            return jsonify({'error': 'Password must be at least 6 characters'}), 400

        if '@' not in email:
            return jsonify({'error': 'Invalid email address'}), 400

        usersCollection = getCollection(COLLECTION_USERS)

        existingUser = usersCollection.find_one({'username': username})
        if existingUser:
            return jsonify({'error': 'Username already exists'}), 409

        existingEmail = usersCollection.find_one({'emailAddress': email})
        if existingEmail:
            return jsonify({'error': 'Email already registered'}), 409

        # Using bcrpyt, function in password.py
        passwordHash = hashPassword(password)

        userDocument = {
            'username': username,
            'emailAddress': email,
            'passwordHash': passwordHash,
            'createdAt': datetime.now(timezone.utc)
        }

        result = usersCollection.insert_one(userDocument)

        return jsonify({
            'message': 'User created successfully',
            'userId': str(result.inserted_id)
        }), 201

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/login', methods=['POST'])
def login():
    try:
        # Get JSON data from request body
        data = request.get_json()

        username = data.get('username').strip()
        password = data.get('password')

        if not username or not password:
            return jsonify({'error': 'Username and password are required'}), 400

        usersCollection = getCollection(COLLECTION_USERS)

        # Check if database connection is working
        if usersCollection is None:
            return jsonify({'error': 'Database connection failed'}), 503

        user = usersCollection.find_one({'username': username})

        if not user:
            return jsonify({'error': 'Invalid username or password'}), 401

        # function in password.py
        passwordMatch = verifyPassword(password, user['passwordHash'])

        if not passwordMatch:
            return jsonify({'error': 'Invalid username or password'}), 401

        return jsonify({
            'message': 'Login successful',
            'userId': str(user['_id']),
            'username': user['username']
        }), 200

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/sessions/create', methods=['POST'])
def createSession():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Missing session data'}), 400

        userId = data.get('userId').strip()
        sessionName = data.get('sessionName').strip()
        sessionLocation = data.get('sessionLocation').strip()

        # sessionLocation not required 
        if not userId or not sessionName:
            return jsonify({'error': 'User ID and session name are required'}), 400

        sessionsCollection = getCollection(COLLECTION_SESSIONS)

        sessionDocument = {
            'userId': userId,
            'sessionName': sessionName,
            'sessionLocation': sessionLocation,
            'createdAt': datetime.now(timezone.utc)
        }

        result = sessionsCollection.insert_one(sessionDocument)

        return jsonify({
            'message': 'Session created',
            'sessionId': str(result.inserted_id)
        }), 201

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/sessions/list', methods=['POST'])
def listSessions():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Missing user data'}), 400

        userId = data.get('userId').strip()

        sessionsCollection = getCollection(COLLECTION_SESSIONS)

        userSessions = sessionsCollection.find({'userId': userId}).sort('createdAt', -1)

        sessions = []

        for session in userSessions:
            createdAt = session.get('createdAt')
            createdAtString = createdAt.isoformat()

            sessions.append({
                'sessionId': str(session.get('_id')),
                'sessionName': session.get('sessionName'),
                'sessionLocation': session.get('sessionLocation'),
                'createdAt': createdAtString
            })

        return jsonify({'sessions': sessions}), 200

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/metrics/avgGradeTrend', methods=['POST'])
def getAvgGradeTrend():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Missing user data'}), 400

        userId = data.get('userId', '').strip()


        sessionsCollection = getCollection(COLLECTION_SESSIONS)

        # chart only V-scale sessions.
        matchingSessions = sessionsCollection.find({
            'userId': userId,
            'gradeStyle': 'V-scale'
        }).sort('createdAt', 1)

        avgGradeValues = []
        sessionDates = []

        for session in matchingSessions:
            avgGradeValue = session.get('avgGradeValue')
            createdAt = session.get('createdAt')

            if createdAt is None:
                continue

            avgGradeValues.append(avgGradeValue)
            sessionDates.append(createdAt.strftime('%m-%d'))

        return jsonify({
            'sessionDates': sessionDates,
            'avgGradeValues': avgGradeValues
        }), 200

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/metrics/bestGradeTrend', methods=['POST'])
def getBestGradeTrend():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Missing user data'}), 400

        userId = data.get('userId', '').strip()


        sessionsCollection = getCollection(COLLECTION_SESSIONS)

        # chart only V-scale sessions.
        matchingSessions = sessionsCollection.find({
            'userId': userId,
            'gradeStyle': 'V-scale'
        }).sort('createdAt', 1)

        bestGradeValues = []
        sessionDates = []

        for session in matchingSessions:
            bestGradeValue = session.get('bestGradeValue')
            createdAt = session.get('createdAt')

            if createdAt is None:
                continue

            bestGradeValues.append(bestGradeValue)
            sessionDates.append(createdAt.strftime('%m-%d'))

        return jsonify({
            'sessionDates': sessionDates,
            'bestGradeValues': bestGradeValues
        }), 200

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/metrics/attemptsTrend', methods=['POST'])
def getAttemptsTrend():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Missing user data'}), 400

        userId = data.get('userId', '').strip()


        sessionsCollection = getCollection(COLLECTION_SESSIONS)
        routesCollection = getCollection(COLLECTION_ROUTES)

        userSessions = sessionsCollection.find({'userId': userId}).sort('createdAt', 1)

        sessionDates = []
        totalAttemptsValues = []

        for session in userSessions:
            sessionId = str(session.get('_id'))
            createdAt = session.get('createdAt')

            sessionRoutes = list(routesCollection.find({'sessionId': sessionId}))
            totalAttempts = 0

            for route in sessionRoutes:
                attempts = route.get('attempts', '0')
                totalAttempts += int(attempts)

            sessionDates.append(createdAt.strftime('%m-%d'))
            totalAttemptsValues.append(totalAttempts)

        return jsonify({
            'sessionDates': sessionDates,
            'totalAttemptsValues': totalAttemptsValues
        }), 200

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/routes/create', methods=['POST'])
def createRoute():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Missing route data'}), 400

        userId = data.get('userId').strip()
        sessionId = data.get('sessionId').strip()
        routeName = data.get('routeName').strip()
        gradeStyle = data.get('gradeStyle').strip()
        grade = data.get('grade').strip()
        attempts = data.get('attempts').strip()
        climbStyle = data.get('climbStyle').strip()

        if not userId or not sessionId:
            return jsonify({'error': 'User ID and session ID are required'}), 400

        if not routeName or not gradeStyle or not grade or not attempts or not climbStyle:
            return jsonify({'error': 'All route fields are required'}), 400

        # gives grade a value for metric calculations from metrics.py
        gradeValue = gradeValueMapping.get(gradeStyle, {}).get(grade)

        routesCollection = getCollection(COLLECTION_ROUTES)

        routeDocument = {
            'userId': userId,
            'sessionId': sessionId,
            'routeName': routeName,
            'gradeStyle': gradeStyle,
            'grade': grade,
            'gradeValue': gradeValue,
            'attempts': attempts,
            'climbStyle': climbStyle,
            'createdAt': datetime.now(timezone.utc)
        }

        result = routesCollection.insert_one(routeDocument)

        return jsonify({
            'message': 'Route created',
            'routeId': str(result.inserted_id)
        }), 201

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/sessions/finish', methods=['POST'])
def finishSession():
    try:
        data = request.get_json()

        sessionId = data.get('sessionId').strip()

        # Calculate metrics function found in metrics.py
        metrics = calculateSessionMetrics(sessionId)

        if metrics is None:
            return jsonify({'error': 'No routes found for this session'}), 400

        # Get the routes and gradestyle from the first route
        routes = getSessionRoutes(sessionId)
        gradeStyle = routes[0].get('gradeStyle') if routes else 'Unknown'

        sessionsCollection = getCollection(COLLECTION_SESSIONS)
        
        # update the session document with the calculated metrics
        sessionsCollection.update_one(
            {'_id': ObjectId(sessionId)},
            {'$set': {
                'avgAttempts': metrics['avgAttempts'],
                'bestGrade': metrics['bestGrade'],
                'bestGradeValue': metrics['bestGradeValue'],
                'avgGrade': metrics['avgGrade'],
                'avgGradeValue': metrics['avgGradeValue'],
                'gradeStyle': gradeStyle
            }}
        )

        # Combine metrics and routes into a single response for session summary page
        response = {
            'avgAttempts': metrics['avgAttempts'],
            'bestGrade': metrics['bestGrade'],
            'bestGradeValue': metrics['bestGradeValue'],
            'avgGrade': metrics['avgGrade'],
            'avgGradeValue': metrics['avgGradeValue'],
            'routes': routes
        }
        return jsonify(response), 200

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/sessions/view', methods=['POST'])
def viewSession():
    try:
        data = request.get_json()
        sessionId = data.get('sessionId').strip()

        sessionsCollection = getCollection(COLLECTION_SESSIONS)

        session = sessionsCollection.find_one({'_id': ObjectId(sessionId)})

        if not session:
            return jsonify({'error': 'Session not found'}), 404

        routes = getSessionRoutes(sessionId)

        # All info from the specified session
        response = {
            'sessionName': session.get('sessionName'),
            'sessionLocation': session.get('sessionLocation'),
            'avgAttempts': session.get('avgAttempts'),
            'bestGrade': session.get('bestGrade'),
            'avgGrade': session.get('avgGrade'),
            'gradeStyle': session.get('gradeStyle'),
            'routes': routes
        }
        return jsonify(response), 200

    except Exception:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/test', methods=['GET'])
def test():
    return {'message': 'Flask server is running!', 'status': 'success'}, 200


if __name__ == '__main__':
    app.run(debug=True, port=5000)
