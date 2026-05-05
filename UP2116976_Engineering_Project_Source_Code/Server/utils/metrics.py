from utils.db import getCollection, COLLECTION_ROUTES

# Grade to value mapping for stats
gradeValueMapping = {
    'Font': {
        '4': 1, '4+': 2, '5': 3, '5+': 4, '6a': 5, '6a+': 6, '6b': 7,
        '6b+': 8, '6c': 9, '6c+': 10, '7a': 11, '7a+': 12, '7b': 13,
        '7b+': 14, '7c': 15, '7c+': 16, '8a': 17, '8a+': 18, '8b': 19
    },
    'V-scale': {
        'V0-': 1, 'V0': 2, 'V0+': 3, 'V1': 4, 'V2': 5, 'V3': 6, 'V4': 7,
        'V5': 8, 'V6': 9, 'V7': 10, 'V8': 11, 'V9': 12, 'V10': 13,
        'V11': 14, 'V12': 15, 'V13': 16
    },
    'UK Technical': {
        '4c': 1, '5a': 2, '5b': 3, '5c': 4, '6a': 5, '6b': 6, '6c': 7,
        '7a': 8, '7b': 9
    },
    'Peak B': {
        'B1': 1, 'B2': 2, 'B3': 3, 'B4': 4, 'B5': 5, 'B6': 6, 'B7': 7,
        'B8': 8, 'B9': 9, 'B10': 10, 'B11': 11, 'B12': 12, 'B13': 13
    }
}

# Reverse mapping: value back to grade string
reverseGradeValueMapping = {
    'Font': {
        1: '4', 2: '4+', 3: '5', 4: '5+', 5: '6a', 6: '6a+', 7: '6b',
        8: '6b+', 9: '6c', 10: '6c+', 11: '7a', 12: '7a+', 13: '7b',
        14: '7b+', 15: '7c', 16: '7c+', 17: '8a', 18: '8a+', 19: '8b'
    },
    'V-scale': {
        1: 'V0-', 2: 'V0', 3: 'V0+', 4: 'V1', 5: 'V2', 6: 'V3', 7: 'V4',
        8: 'V5', 9: 'V6', 10: 'V7', 11: 'V8', 12: 'V9', 13: 'V10',
        14: 'V11', 15: 'V12', 16: 'V13'
    },
    'UK Technical': {
        1: '4c', 2: '5a', 3: '5b', 4: '5c', 5: '6a', 6: '6b', 7: '6c',
        8: '7a', 9: '7b'
    },
    'Peak B': {
        1: 'B1', 2: 'B2', 3: 'B3', 4: 'B4', 5: 'B5', 6: 'B6', 7: 'B7',
        8: 'B8', 9: 'B9', 10: 'B10', 11: 'B11', 12: 'B12', 13: 'B13'
    }
}


def calculateSessionMetrics(sessionId):

    # Calculates the metrics seen on the session summary 

    try:
        routesCollection = getCollection(COLLECTION_ROUTES)
        allRoutes = list(routesCollection.find({'sessionId': sessionId}))
        
        if len(allRoutes) == 0:
            return None
        
        # Get the grade style from the first route
        gradeStyle = allRoutes[0].get('gradeStyle')
   
        # Best grade
        bestGradeValue = 0
        bestGradeString = ''
        
        for route in allRoutes:
            routeGradeValue = route.get('gradeValue')
            if routeGradeValue > bestGradeValue:
                bestGradeValue = routeGradeValue
                bestGradeString = route.get('grade')


        # Average attempts
        totalAttempts = 0
        for route in allRoutes:
            routeAttempts = route.get('attempts')
            routeAttempts = float(routeAttempts)
            totalAttempts +=  routeAttempts
        
        numberOfRoutes = len(allRoutes)
        avgAttempts = totalAttempts / numberOfRoutes
        

        # Average grade
        gradeValuesArray = []
        for route in allRoutes:
            gradeValue = route.get('gradeValue')
            gradeValuesArray.append(gradeValue)
        
        # Average all the gradeValues
        totalGradeValue = sum(gradeValuesArray)
        avgGradeValueAsDecimal = totalGradeValue / len(gradeValuesArray)        
        avgGradeValue = int(avgGradeValueAsDecimal)
        
        # Use the static reverse mapping dictionary to get the grade string
        avgGradeString = reverseGradeValueMapping[gradeStyle].get(avgGradeValue, 'Unknown')
        
        
        return {
            'avgAttempts': avgAttempts,
            'bestGrade': bestGradeString,
            'bestGradeValue': bestGradeValue,
            'avgGrade': avgGradeString,
            'avgGradeValue': avgGradeValue
        }
        
    except Exception as error:
        print(f"Calculate metrics error: {error}")
        return None
