// Stopwatch element selectors
const speedStartBtn = document.querySelector('.speedStartBtn');
const speedStopBtn = document.querySelector('.speedStopBtn');
const speedResetBtn = document.querySelector('.speedResetBtn');
const speedTimeValue = document.querySelector('.speedTimeValue');


let totalElapsedTime = 0;  
let stopwatchRunning = false;
let stopwatchIntervalId = null;


function formatStopwatchTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((milliseconds % 1000) / 10);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(centiseconds).padStart(2, '0')}`;
}


function updateStopwatchDisplay() {
    speedTimeValue.textContent = formatStopwatchTime(totalElapsedTime);
}


function startStopwatch() {
    if (!stopwatchRunning) {
        stopwatchRunning = true;
        stopwatchIntervalId = setInterval(() => {

            // 10ms interval 
            totalElapsedTime += 10;  
            updateStopwatchDisplay();
        }, 10);
    }
}


function stopStopwatch() {
    if (stopwatchRunning) {
        stopwatchRunning = false;
        clearInterval(stopwatchIntervalId);
        stopwatchIntervalId = null;
    }
}


function resetStopwatch() {
    stopwatchRunning = false;
    clearInterval(stopwatchIntervalId);
    stopwatchIntervalId = null;
    totalElapsedTime = 0;
    speedTimeValue.textContent = '00:00:00';
}


speedStartBtn.addEventListener('click', startStopwatch);
speedStopBtn.addEventListener('click', stopStopwatch);
speedResetBtn.addEventListener('click', resetStopwatch);
