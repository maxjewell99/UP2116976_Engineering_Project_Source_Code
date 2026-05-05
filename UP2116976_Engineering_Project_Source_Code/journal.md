

# For general note throughout developement

## FR1
### Users must be able to create an account or log in

### How signing up for an account works

- User clicks on "Create an account" at the bottom of the login section, they will be redirected to sign up section
- User enters a username, email, password and will be asked to confirm the password by re-entering it
- Once pressed "Create account" the signupForm event listener will be triggered, this starts the handleSignup() function
- Values will be assigned to variables and error handled against null values, length and symbol parameters
- If all is successful, a post request is made to the signup route in the server with the users credentials and the function will await a response
- Server will recieve the post request and unpack the JSON object and error handle again
- COLLECTION_USERS will be called to check if the username or email exists already
- Users password is salted and hashed by calling the hashPassword function within the password.py file in ultils folder
- Then a document (instance) is made of the user and their details and inserted into the database
- Finally a return JSON object is sent back to verify the account is valid and has been made successfully (code 201)
- If there is no issues regarding error handling, a popup alert will say success, now login etc...
- Webapp will switch back to login section so they may log in with there new account

### How logging into an account works

- User enters their username and password for their account
- Once pressed "Login" the loginForm event listener will be triggered which starts the handleLogin() function
- Username and password values are taken from form and assigned to variables and checked against null values
- If successful, a post request is made to the login route in the server with the users details and the function will await a response
- Server will receive the request and unpack the JSON object and error handle null values
- Database connection is checked
- Username is found in COLLECTION_USERS by using MongoDB's find_one attribute
- Verifies password by using the verifyPassword() function within password.py file
- If the password matches what is stored, a JSON object is sent back to say the login was successful (200)
- Response is checked on the client side, if so, the user is shown to the home page section



## FR2
### User must be able to save a climbing session

### How adding a session works

- User will press on the "Create session" button from the home page, once clicked, the "Create session" section will be displayed
- User will enter session name and location, followed by the details of their route (grade style, grade, number of attempts and route style)
- Upon clicking "Add route" the addRouteBtn() event listener will be triggered
- Each input field will be assigned to a variable, with error handling to check for null values (session location can be left blank)
- If this is the first route the user is adding, a post request will be made to the sessions/create route in the server with the sessionName, sessionLocation and userId from localStorage
- The JSON object will be recieved and the data will be assigned to variables, and checked once more for null values
- The COLLECTION_SESSIONS collection will be referenced, and a sessionDocument will be created with the data from the JSON object
- sessionDocument will be inserted into the collection and a success message will be sent back to the client (code 201) with the sessionId 
- Client side will await a response and check if it is ok, then the sessionId is saved for future routes made by the user


## FR3
### Users must be able to add a route to a session
### How adding a route works

- In the same event listener another post request to routes/create to add the route into the route collection is made as now the sessionId is known
- Now in the routes/create route, the JSON object is recieved and data is assigned to variables
- Each input field is checked for null values to ensure there is no missing information
- gradeValue is created to assign the grade of the route to a number system so metrics like average grade and best grade can be calculated. This is done by calling the dictionary in the metrics.py file to get the value associated with the key (e.g. V7 = 10)
- The COLLECTION_ROUTES collection is referenced, and all route information is assigned to the routeDocument.
- The routeDocument is inserted into the collection and a success message will be sent back to the client
- On the client side will await a response from the server and check the response to see if it was successful
- Finally, the input fields for adding a route are reset


## FR4
### Users must be able to view all saved sessions

### How Session history works (list)

- User clicks on Session history tile on the home page section, this triggers the viewSessionBtn event listener
- userId is collected from local storage
- A post request is made to the list route on the server with the userId within the JSON object, the event listener will await a response
- In the list route, the data will be unpacked and checked if it is null 
- All sessions from the COLLECTION_SESSIONS collection is assigned to sessionsCollection
- All sessions in the collection with the users userId are found and sorted in descending order 
- Each session within the users sessions are iterated through. The time in which they were saved/created is taken and formated
- This is then appended to the empty sessions array, as well as the sessionId, sessionName and sessionLocation
- This array is then returned to the client side (index.js)
- The client side will check if the response is successful and parse the session data into the renderSessionHistory() function
- In this function the data is checked for null values, and the time element is parsed into the formatSessionDate() function for formatting
- Finally each element is appended into the correct section of the 'div' (list) so the user knows which session they want to click and view

### How Session history works (if user clicks on a specific session)

- User clicks on a specific session in the list of sessions provided
- As each session element of the list has a click event listener, it will be triggered when the user has done so
- Once the server has recieved this request, it queries the sessions collection using find_one() with the sessionId to retrieve the specific session document
- A post request is made to the view route on the server with the sessionId within the JSON object and will await a response
- Once the server has recieved this request, it will retrieve the all sessions and use the find_one() attribute to locate the specific session using sessionId
- All routes from this session will be assigned to the variable routes and put into the response object, along with all the other information associated with the session
- This object is then recieved on the client side and placed into HTML elements in the same format as you would see the session summary after saving a session
- Finally, each route is placed into a row of the table by appending data for each route available




## FR5
### Users must be able to access their profile

-- User can open the profile tile
-- No info on there yet as other features are required first



## FR6
### Application must display session summary after a session is saved

i would change the reverse mapping to on the fly if i had time

originally had the logic for grabbing and calculating the metrics for session summary in the finishSession() function in the app.py file which was fine for the session summary of the most recently created session. However when thinking of the implementation of the "view session" feature where a user can select any session and recieve the session summary, the problem arose. If i wanted to reuse the logic and not have to repeat myself, causing more lines of unessary code, i couldnt have the logic in the finishSession() function as i wouldn't be able to access it again. So i decided to make another utiliy file in the server folder in which it would have the logic needed, but it could be accessed by both finishSession() and viewSessions(). Meaning i did not have to repeat anymore code unnecessarily.

### How session summary works

- User will enter their session information
- When the user presses the "Finish session", the finishSessionBtn event listener will be triggered
- A POST request will be made to the finish route on the server with the users current sessionId
- In the finishSession() function in the app.py file the JSON object is unpacked and checked if there is a sessionId in the data
- The calculateSessionMetrics() function is then called (found in the matrics.py file) with the sessionId parsed into it
- In the calculateSessionMetrics() function, the COLLECTION_ROUTES collection is called and assigned to routesCollection
- All the routes with the matching sessionId parsed to the function are found with ".find" attribute and put into a list
- If there are no routes, None is returned. The gradeStyle is taken from the first route and used in the average grad calculation as the key for accessing the correct reverseGradeValueMapping dictionary

- Best Grade
    - Loops through each route from allRoutes list
    - It will take the value from gradeValue and compare it to a temp variable, when a higher value is found, bestGradeValue and bestGradeString is updated
    - Then the equivelant grade is assigned to "bestGradeString"

- Average Attempts
    - Loops through each route from the allRoutes list
    - Takes the number of attempts and converts it to a float
    - Then it will be added to the value of totalAttempts
    - Finally the average and result is calculated and assigned to avgAttempts

- Average Grade
    - Loops through all routes in allRoutes list
    - Each gradeValue will be appended to the empty gradeValueArray 
    - The total value is summed, averaged and rounded down if its a decimal value
    - Then the reverseGradeValueMapping dictionary is used to compare the averageGradeValue to the grade style value (e.g 10 = V7)

- These three metrics will be returned back to the finishSession() function assigned to metrics
- All routes the user has in the database with the current sessionId is retrieved using the getSessionRoutes() function
- A response object is sent to the client side containing the three metrics and the routes retrieved
- Client side will recieve the JSON object and unpack its values
- sessionName, sessionLocation, avgAttempts, bestGrade and avgGrade values are placed into the predefined HTML elements
- The route data is then appended into the table row by row
- All fields from the form are then cleared and the currentSessionId is reset to null value ready for the next session to be created
- Create session section is hidden and the session summary section is shown


## To do until end of week
- Code clean-up
- Complete explanation


## FR7
### Application should display visual progress charts (e.g. highest grade per session, number of ascents per session)

- to make this happen i had to adjust the return values in calculateSessionMetrics() function in metrics.py to include the numerical values of bestGrade and avgGrade
- i could use the value of bestGradeValue in the return 
- for avgGrade i could use the value of avgGradeValueAsInteger

### How the Average Grade chart works (V-scale only for now)

- User will click onto the profile section, from the home section
- This will trigger an event listener which will show the profile page and call the loadAvgGradeTrendChart() function within the profileChart.js file
- Within this function the userId is taken from localStorage 
- If so, a POST request will be made to the avgGradeTrend app route with the userId in the JSON object
- In getAvgGradeTrend() function (via the avgGradeTrend app route) the JSON object will be unpackaged 
- The collection of sessions will be retrieved and all sessions with the same userId, and have sessions using V-scale will be saved into matchingSessions in ascending order
- From here, they will be iterated through, every avgGradeValue and createdAt instance will be appended into seperate arrays until the loop ends. However the createdAt instances will be formatted into month and day only
- These two arrays are then returned back to the loadAvgGradeTrendChart() function in profileChart.js where it is awaiting a response JSON object
- A check is made to see if either array is empty, if so, the chart will be removed as there is no data to plot
- If there is data in both arrays, the renderAvgGradeChart() function is called with both arrays as parameters
- In renderAvgGradeChart() an instance of a new chart is made, with sessionDates as x-axis labels and avgGradeValues as the data to be plotted
- When referencing to the y-axis in the scales instance, a callback is made, in which each tick value (i.e each value on the y-axis) is converted from standard numeric values to the grading system via the valueToVScaleLabelMap dictionary defined at the top of the file (i need to explain this part better). This also happens in the tooltip instance where the dictionary is used to convert the numerical value to its grade style value.
- Finally, this is displayed to the user via the avgGradeChart canvas element, however if the opens the profile section again, the removeChart() function will be called. Thus, removing the chart and a new chart is made to make sure the user has the latest data on the chart


## FR8
### Application should have an integrated timer for speed climbing



## FR9 
### Users should be able to upload images to their climbing sessions



## FR10
### Users should be able to set a personal goal(s) 


## FR13
### Application should display popup messages (burnout/injury warnings)

- User will click on speed climbing or create a session section from the home page
- There are two variables for this, one for create session and one for speed climbing, both assigned to 1 initially
- When the user clicks one of these sections, the relevant variable increases by one
- The variable is then checked to see if it is divisible by 3, if so, the popup message is displayed on top of that section
- This is done by treating the popup message as its own HTML section which can be hidden or shown, keeping to the same structure used for the different "pages" in the webapp
- It was chosen for the messages to display every third click so they are not shown constantly, reducing the chance of users instantly dismissing them without reading
- If the user presses continue, the popup message will be hidden


## TO DO
1. change 6+ in attempts, because it is a string it can not be processed for metrics. change to just having more options (1 - 9 maybe)
2. 


## Grade conversion map

Because some grading systems make use of letters and symbols (5c or 6a+ or 5.10a) I will need to have a 1:1 system I can map to for each style.
These will not be able to be cross referenced for now, but I can't say that many climbers use multiple grade systems at one time.

Keep the grades bouldering ones only
then for speed climbing use a different metric if needed.


### Font 
4 - 1
4+ - 2
5 - 3
5+ - 4
6a - 5
6a+ - 6
6b - 7
6b+ - 8
6c - 9
6c+ - 10
7a - 11
7a+ - 12
7b - 13
7b+ - 14
7c - 15
7c+ - 16
8a - 17
8a+ - 18
8b - 19


### V-scale
V0- - 1
V0 - 2
V0+ - 3
V1 - 4
V2 - 5
V3 - 6
V4 - 7
V5 - 8
V6 - 9
V7 - 10
V8 - 11
V9 - 12
V10 - 13
V11 - 14
V12 - 15
V13 - 16


### UK Technical
4c - 1
5a - 2
5b - 3
5c - 4
6a - 5
6b - 6
6c - 7
7a - 8
7b - 9


### Peak B
B1 - 1  
B2 - 2
B3 - 3
B4 - 4
B5 - 5
B6 - 6
B7 - 7
B8 - 8
B9 - 9
B10 - 10
B11 - 11
B12 - 12
B13 - 13


## Error codes to include for app.py

200 - request success

201 - new resource success

400 - bad req

401 - unauth

404 - not found

409 - req conflict with existing data

500 - server error

503 - service unavail