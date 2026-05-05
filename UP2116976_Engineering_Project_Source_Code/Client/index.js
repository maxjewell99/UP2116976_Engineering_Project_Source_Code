const loginButton = document.getElementById('loginButton');
const backButton = document.getElementById('backButton');
const loginSection = document.getElementById('loginSection');
const signupSection = document.getElementById('signupSection');
const homeSection = document.getElementById('homeSection');
const profileSection = document.getElementById('profileSection');
const profileBox = document.getElementById('profileBox');
const profileGreeting = document.getElementById('profileGreeting');
const createAccountLink = document.getElementById('showSignupLink');
const loginLink = document.getElementById('showLoginLink');
const createSessionSection = document.getElementById('createSessionSection');
const speedClimbingSection = document.getElementById('speedClimbingSection');
const sessionSummarySection = document.getElementById('sessionSummarySection');
const closeSessionSummaryBtn = document.getElementById('closeSessionSummary');
const createSessionBtn = document.querySelector('.createSessionBtn');
const createSessionWarningOverlay = document.getElementById('createSessionWarningOverlay');
const speedClimbingWarningOverlay = document.getElementById('speedClimbingWarningOverlay');
const createSessionWarningContinueBtn = document.getElementById('createSessionWarningContinueBtn');
const speedClimbingWarningContinueBtn = document.getElementById('speedClimbingWarningContinueBtn');

const viewSessionBtn = document.querySelector('.viewSessionBtn');
const sessionHistorySection = document.getElementById('sessionHistorySection');
const sessionHistoryList = document.getElementById('sessionHistoryList');

const speedClimbingBtn = document.querySelector('.speedClimbingBtn');
const finishSessionBtn = document.getElementById('finishSession');
const addRouteBtn = document.getElementById('addRoute');
const gradeStyleSelect = document.getElementById('gradeStyle');
const gradeSelect = document.getElementById('grade');
const sessionNameInput = document.getElementById('sessionName');
const sessionLocationInput = document.getElementById('sessionLocation');
const routeNameInput = document.getElementById('routeName');
const attemptsSelect = document.getElementById('attempts');
const climbStyleSelect = document.getElementById('climbStyle');

const loginForm = document.getElementById('loginForm');
const loginUsernameInput = document.getElementById('loginUsername');
const loginPasswordInput = document.getElementById('loginPassword');
const loginErrorMessage = document.getElementById('loginError');

const signupForm = document.getElementById('signupForm');
const signupUsernameInput = document.getElementById('signupUsername');
const signupEmailInput = document.getElementById('signupEmail');
const signupPasswordInput = document.getElementById('signupPassword');
const signupConfirmPasswordInput = document.getElementById('signupConfirmPassword');
const signupErrorMessage = document.getElementById('signupError');

const SERVER_URL = 'http://localhost:5000';
let currentSessionId = null;
let currentSessionGradeStyle = null;
let createSessionClickCount = 1;
let speedClimbingClickCount = 1;


const gradeMapping = {

    // Grade mapping for different styles

    'Font': ['4', '4+', '5', '5+', '6a', '6a+', '6b', '6b+', '6c', '6c+', '7a', '7a+', '7b', '7b+', '7c', '7c+', '8a', '8a+', '8b'],
    'V-scale': ['V0-', 'V0', 'V0+', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8', 'V9', 'V10', 'V11', 'V12', 'V13'],
    'UK Technical': ['4c', '5a', '5b', '5c', '6a', '6b', '6c', '7a', '7b'],
    'Peak B': ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B11', 'B12', 'B13']
};


function updateGrades() {

    // Function to change grades based on selected grade style

    const selectedStyle = gradeStyleSelect.value;
    const grades = gradeMapping[selectedStyle] || [];

    // Clear existing options
    gradeSelect.innerHTML = '<option value="">Select</option>';

    // Add new options based on selected style
    grades.forEach(grade => {
        const option = document.createElement('option');
        option.value = grade;
        option.textContent = grade;
        gradeSelect.appendChild(option);
    });
}


function displayError(errorElement, message) {

    errorElement.textContent = message;
    errorElement.style.display = 'block';
}


function clearError(errorElement) {

    errorElement.textContent = '';
    errorElement.style.display = 'none';
}


function formatSessionDate(dateString) {

    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);

    return `${day}/${month}/${year}`;
}

function renderSessionHistory(sessions) {
    sessionHistoryList.innerHTML = '';

    if (!sessions || sessions.length === 0) {
        sessionHistoryList.textContent = 'No sessions found';
        return;
    }

    // Creates a list item for each session from quering against the userId

    sessions.forEach(session => {
        const item = document.createElement('div');
        item.className = 'historyItem';
        item.dataset.sessionId = session.sessionId;
        item.style.cursor = 'pointer';

        const left = document.createElement('div');
        left.className = 'historyLeft';
        left.textContent = `${session.sessionName} | ${session.sessionLocation}`;

        const right = document.createElement('div');
        right.className = 'historyRight';
        right.textContent = `Created: ${formatSessionDate(session.createdAt)}`;

        item.appendChild(left);
        item.appendChild(right);

        // click handler to view this session
        item.addEventListener('click', function () {
            viewSessionDetail(session.sessionId);
        });

        sessionHistoryList.appendChild(item);
    });
}


async function viewSessionDetail(sessionId) {

    const start = performance.now();

    // Fetches session details from backend and displays them as session summary

    try {
        const response = await fetch(`${SERVER_URL}/api/sessions/view`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sessionId: sessionId
            })
        });

        const sessionData = await response.json();

        if (!response.ok) {
            alert(sessionData.error || 'Failed to load session.');
            return;
        }

        document.getElementById('sessionNameDisplay').textContent = sessionData.sessionName;
        document.getElementById('sessionLocationDisplay').textContent = sessionData.sessionLocation;
        document.getElementById('avgAttemptsValue').textContent = sessionData.avgAttempts.toFixed(2);
        document.getElementById('bestGradeValue').textContent = sessionData.bestGrade;
        document.getElementById('avgGradeValue').textContent = sessionData.avgGrade;


        // Displays routes in table from the sessionData response
        const routes = sessionData.routes;
        const routesTableBody = document.getElementById('routesTableBody');

        routesTableBody.innerHTML = '';

        // New row for each route 
        routes.forEach(route => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${route.routeName}</td>
                <td>${route.grade}</td>
                <td>${route.gradeStyle}</td>
                <td>${route.attempts}</td>
                <td>${route.climbStyle}</td>
            `;
            routesTableBody.appendChild(row);
        });

        sessionHistorySection.style.display = 'none';
        sessionSummarySection.style.display = 'grid';
        backButton.style.display = 'block';

    } catch (error) {
        console.error('View session error:', error);
        alert('Cannot connect to server');
    }

    console.log('History Session Summary Time:', (performance.now() - start).toFixed(2), 'ms');
}



async function handleSignup(event) {

    const start = performance.now();

    // Stop form from refreshing the page
    event.preventDefault();

    // Clear any error messages
    clearError(signupErrorMessage);

    const username = signupUsernameInput.value.trim();
    const email = signupEmailInput.value.trim();
    const password = signupPasswordInput.value.trim();
    const confirmPassword = signupConfirmPasswordInput.value.trim();

    // Simple client side validation
    if (!username || !email || !password || !confirmPassword) {
        displayError(signupErrorMessage, 'All fields are required');
        return;
    }

    if (password.length < 6) {
        displayError(signupErrorMessage, 'Password must be at least 6 characters');
        return;
    }

    if (password !== confirmPassword) {
        displayError(signupErrorMessage, 'Passwords do not match');
        return;
    }

    if (!email.includes('@')) {
        displayError(signupErrorMessage, 'Invalid email address');
        return;
    }


    try {
        const response = await fetch(`${SERVER_URL}/api/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });

        const responseData = await response.json();

        // Used for testing
        // console.log('Error message: ', responseData.error);

        if (response.ok) {
            alert('Account created successfully! Please login with your new account.');
            signupForm.reset();
            signupSection.style.display = 'none';
            loginSection.style.display = 'flex';

        } else {
            displayError(signupErrorMessage, responseData.error || 'Signup failed. Please try again.');
        }

    } catch (error) {
        console.error('Signup error:', error);
        displayError(signupErrorMessage, 'Make sure Flask is running on correct port.');
    }

    console.log('Signup Time:', (performance.now() - start).toFixed(2), 'ms');
    
}


async function handleLogin(event) {

    const start = performance.now();

    // Stop form from refreshing the page
    event.preventDefault();

    clearError(loginErrorMessage);

    const username = loginUsernameInput.value.trim();
    const password = loginPasswordInput.value;

    // Client side error handling 
    if (!username || !password) {
        displayError(loginErrorMessage, 'Username and password are required');
        console.log('Error message: ', loginErrorMessage.textContent);
        return;
    }


    try {
        const response = await fetch(`${SERVER_URL}/api/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const responseData = await response.json();

        // Used for testing
        console.log('Login response data:', responseData);

        // Check if request was successful 
        if (response.ok) {
            localStorage.setItem('userId', responseData.userId);
            localStorage.setItem('username', responseData.username);
            loginForm.reset();
            loginSection.style.display = 'none';
            homeSection.style.display = 'grid';

        } else {
            displayError(loginErrorMessage, responseData.error || 'Login failed. Please try again.');
        }

    } catch (error) {
        console.error('Login error:', error);
        displayError(loginErrorMessage, 'Make sure Flask is running on correct port.');
    }

    console.log('Login Time:', (performance.now() - start).toFixed(2), 'ms');

}


loginForm.addEventListener('submit', handleLogin);
signupForm.addEventListener('submit', handleSignup);
gradeStyleSelect.addEventListener('change', updateGrades);

createAccountLink.addEventListener('click', function (event) {
    event.preventDefault();
    loginSection.style.display = 'none';
    signupSection.style.display = 'flex';
});


loginLink.addEventListener('click', function (event) {
    event.preventDefault();
    signupSection.style.display = 'none';
    loginSection.style.display = 'flex';
});


createSessionBtn.addEventListener('click', function () {

    const start = performance.now();


    createSessionClickCount += 1;

    homeSection.style.display = 'none';
    createSessionSection.style.display = 'grid';
    backButton.style.display = 'block';

    console.log('Create Session Time:', (performance.now() - start).toFixed(2), 'ms');

    if (createSessionWarningOverlay) {
        createSessionWarningOverlay.style.display = createSessionClickCount % 3 === 0 ? 'grid' : 'none';
    }
});

if (createSessionWarningContinueBtn) {
    createSessionWarningContinueBtn.addEventListener('click', function () {
        createSessionWarningOverlay.style.display = 'none';
    });
}


viewSessionBtn.addEventListener('click', async function () {

    // const start = performance.now();

    const userId = localStorage.getItem('userId');

    try {
        const response = await fetch(`${SERVER_URL}/api/sessions/list`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: userId
            })
        });

        const responseData = await response.json();

        if (!response.ok) {
            alert(responseData.error || 'Failed to load session history.');
            return;
        }

        renderSessionHistory(responseData.sessions);

        homeSection.style.display = 'none';
        sessionHistorySection.style.display = 'grid';
        backButton.style.display = 'block';
    } catch (error) {
        console.error('Session history error:', error);
        alert('Cannot connect to server. Make sure Flask is running on correct port.');
    }

    // console.log('Session History Time:', (performance.now() - start).toFixed(2), 'ms');

});


profileBox.addEventListener('click', function () {

    const start = performance.now();

    const username = localStorage.getItem('username');
    profileGreeting.textContent = `Hello ${username}`;
    homeSection.style.display = 'none';
    profileSection.style.display = 'grid';
    backButton.style.display = 'block';

    if (typeof window.loadAvgGradeTrendChart === 'function') {
        window.loadAvgGradeTrendChart();
    }

    if (typeof window.loadBestGradeTrendChart === 'function') {
        window.loadBestGradeTrendChart();
    }

    if (typeof window.loadAttemptsTrendChart === 'function') {
        window.loadAttemptsTrendChart();
    }

    console.log('Profile Load Time:', (performance.now() - start).toFixed(2), 'ms');

});


speedClimbingBtn.addEventListener('click', function () {

    const start = performance.now();

    speedClimbingClickCount += 1;

    homeSection.style.display = 'none';
    speedClimbingSection.style.display = 'grid';
    backButton.style.display = 'block';

    console.log('Speed Climbing Time:', (performance.now() - start).toFixed(2), 'ms');

    if (speedClimbingWarningOverlay) {
        speedClimbingWarningOverlay.style.display = speedClimbingClickCount % 3 === 0 ? 'grid' : 'none';
    }
});


if (speedClimbingWarningContinueBtn) {
    speedClimbingWarningContinueBtn.addEventListener('click', function () {
        speedClimbingWarningOverlay.style.display = 'none';
    });
}


addRouteBtn.addEventListener('click', async function () {

    const start = performance.now();

    const sessionName = sessionNameInput.value.trim();
    const sessionLocation = sessionLocationInput.value.trim();
    const routeName = routeNameInput.value.trim();
    const gradeStyle = gradeStyleSelect.value;
    const grade = gradeSelect.value;
    const attempts = attemptsSelect.value;
    const climbStyle = climbStyleSelect.value;
    const userId = localStorage.getItem('userId');

    // Client side validation
    if (!userId) {
        alert('You must be logged in to add a route.');
        return;
    }

    if (!sessionName) {
        alert('Session name is required.');
        return;
    }

    if (!routeName || !gradeStyle || !grade || !attempts || !climbStyle) {
        alert('Please complete all route fields.');
        return;
    }

    // Keep a single grade style per session for valid metrics.
    if (currentSessionGradeStyle && gradeStyle !== currentSessionGradeStyle) {
        alert(`This session is locked to ${currentSessionGradeStyle}. Please use the same grade style for all routes in this session.`);
        return;
    }

    try {
        // if this is the first route create session first
        if (!currentSessionId) {
            const sessionResponse = await fetch(`${SERVER_URL}/api/sessions/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: userId,
                    sessionName: sessionName,
                    sessionLocation: sessionLocation
                })
            });

            const sessionData = await sessionResponse.json();

            if (!sessionResponse.ok) {
                alert(sessionData.error || 'Failed to create session.');
                return;
            }

            // saved session ID for adding future routes
            currentSessionId = sessionData.sessionId;
        }

        const routeResponse = await fetch(`${SERVER_URL}/api/routes/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: userId,
                sessionId: currentSessionId,
                routeName: routeName,
                gradeStyle: gradeStyle,
                grade: grade,
                attempts: attempts,
                climbStyle: climbStyle
            })
        });

        const routeData = await routeResponse.json();

        if (!routeResponse.ok) {
            alert(routeData.error || 'Failed to add route.');
            return;
        }

        if (!currentSessionGradeStyle) {
            currentSessionGradeStyle = gradeStyle;
        }

        routeNameInput.value = '';
        gradeStyleSelect.value = '';
        gradeSelect.innerHTML = '<option value="">Select</option>';
        attemptsSelect.value = '';
        climbStyleSelect.value = '';

    } catch (error) {
        console.error('Add route error:', error);
        alert('Make sure Flask is running on the correct port.');
    }

    console.log('Add Route Time:', (performance.now() - start).toFixed(2), 'ms');

});


finishSessionBtn.addEventListener('click', async function () {

    const start = performance.now();

    const sessionName = sessionNameInput.value.trim();
    const sessionLocation = sessionLocationInput.value.trim();

    if (!currentSessionId) {
        alert('Please add at least one route first.');
        return;
    }

    try {
        // Backend request to calculate metrics
        const finishResponse = await fetch(`${SERVER_URL}/api/sessions/finish`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sessionId: currentSessionId
            })
        });

        const metricsData = await finishResponse.json();

        if (!finishResponse.ok) {
            alert(metricsData.error || 'Failed to finish session.');
            return;
        }

        const avgAttempts = metricsData.avgAttempts;
        const bestGrade = metricsData.bestGrade;
        const avgGrade = metricsData.avgGrade;

        // Diplay session info
        document.getElementById('sessionNameDisplay').textContent = sessionName;
        document.getElementById('sessionLocationDisplay').textContent = sessionLocation;
        document.getElementById('avgAttemptsValue').textContent = avgAttempts.toFixed(2);
        document.getElementById('bestGradeValue').textContent = bestGrade;
        document.getElementById('avgGradeValue').textContent = avgGrade;


        const routes = metricsData.routes;
        const routesTableBody = document.getElementById('routesTableBody');

        routesTableBody.innerHTML = '';

        // new row for each route in session
        routes.forEach(route => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${route.routeName}</td>
                <td>${route.grade}</td>
                <td>${route.gradeStyle}</td>
                <td>${route.attempts}</td>
                <td>${route.climbStyle}</td>
            `;
            routesTableBody.appendChild(row);
        });

        sessionNameInput.value = '';
        sessionLocationInput.value = '';
        routeNameInput.value = '';
        gradeSelect.innerHTML = '<option value="">Select</option>';
        attemptsSelect.value = '';
        climbStyleSelect.value = '';

        currentSessionId = null;
        currentSessionGradeStyle = null;

        createSessionSection.style.display = 'none';
        sessionSummarySection.style.display = 'grid';
        backButton.style.display = 'none';

    } catch (error) {
        console.error('Finish session error:', error);
        alert('Make sure Flask is running on the correct port.');
    }

    console.log('Finish Session Time:', (performance.now() - start).toFixed(2), 'ms');
});


closeSessionSummaryBtn.addEventListener('click', function () {
    backButton.click();
});


backButton.addEventListener('click', function () {
    createSessionSection.style.display = 'none';
    speedClimbingSection.style.display = 'none';
    profileSection.style.display = 'none';
    sessionHistorySection.style.display = 'none';
    sessionSummarySection.style.display = 'none';
    homeSection.style.display = 'grid';
    backButton.style.display = 'none';

    if (createSessionWarningOverlay) {
        createSessionWarningOverlay.style.display = 'none';
    }

    if (speedClimbingWarningOverlay) {
        speedClimbingWarningOverlay.style.display = 'none';
    }

    // Safety reset when leaving create-session flow.
    currentSessionId = null;
    currentSessionGradeStyle = null;
});

