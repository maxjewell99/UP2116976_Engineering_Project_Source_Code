const CHART_SERVER_URL = 'http://localhost:5000';


// Static mapping dictionary for labels on charts
const valueToVScaleLabelMap = {
    1: 'V0-',
    2: 'V0',
    3: 'V0+',
    4: 'V1',
    5: 'V2',
    6: 'V3',
    7: 'V4',
    8: 'V5',
    9: 'V6',
    10: 'V7',
    11: 'V8',
    12: 'V9',
    13: 'V10',
    14: 'V11',
    15: 'V12',
    16: 'V13'
};


const avgGradeChartCanvas = document.getElementById('avgGradeChart');
const bestGradeChartCanvas = document.getElementById('bestGradeChart');
const attemptsChartCanvas = document.getElementById('attemptsChart');
let avgGradeChartInstance = null;
let bestGradeChartInstance = null;
let attemptsChartInstance = null;


function removeChart(chartInstance) {
    if (chartInstance) {
        chartInstance.destroy();
    }

    return null;
}


function renderAvgGradeChart(sessionDates, avgGradeValues) {
    if (!avgGradeChartCanvas || typeof Chart === 'undefined') {
        return;
    }

    avgGradeChartInstance = removeChart(avgGradeChartInstance);

    avgGradeChartInstance = new Chart(avgGradeChartCanvas, {
        type: 'line',
        data: {
            labels: sessionDates,
            datasets: [{
                label: 'Average Grade (V-scale)',
                data: avgGradeValues,
                borderColor: '#2f7d32',
                backgroundColor: 'rgba(47, 125, 50, 0.12)',
                borderWidth: 2,
                tension: 0.25,
                pointRadius: 3,
                pointHoverRadius: 5,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const yValue = context.parsed.y;
                            const gradeLabel = valueToVScaleLabelMap[yValue];
                            return `Average Grade: ${gradeLabel}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Session Date (MM-DD)'
                    }
                },
                y: {
                    min: 1,
                    max: 16,
                    ticks: {
                        stepSize: 1,
                        callback: function (tickValue) {
                            return valueToVScaleLabelMap[tickValue];
                        }
                    },
                    title: {
                        display: true,
                        text: 'V-scale Grade'
                    }
                }
            }
        }
    });
}


function renderBestGradeChart(sessionDates, bestGradeValues) {
    if (!bestGradeChartCanvas || typeof Chart === 'undefined') {
        return;
    }

    bestGradeChartInstance = removeChart(bestGradeChartInstance);

    bestGradeChartInstance = new Chart(bestGradeChartCanvas, {
        type: 'line',
        data: {
            labels: sessionDates,
            datasets: [{
                label: 'Best Grade (V-scale)',
                data: bestGradeValues,
                borderColor: '#8b5e34',
                backgroundColor: 'rgba(139, 94, 52, 0.12)',
                borderWidth: 2,
                tension: 0.25,
                pointRadius: 3,
                pointHoverRadius: 5,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const yValue = context.parsed.y;
                            const gradeLabel = valueToVScaleLabelMap[yValue];
                            return `Best Grade: ${gradeLabel}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Session Date (MM-DD)'
                    }
                },
                y: {
                    min: 1,
                    max: 16,
                    ticks: {
                        stepSize: 1,
                        callback: function (tickValue) {
                            return valueToVScaleLabelMap[tickValue];
                        }
                    },
                    title: {
                        display: true,
                        text: 'V-scale Grade'
                    }
                }
            }
        }
    });
}


function renderAttemptsChart(sessionDates, totalAttemptsValues) {
    if (!attemptsChartCanvas || typeof Chart === 'undefined') {
        return;
    }

    attemptsChartInstance = removeChart(attemptsChartInstance);

    attemptsChartInstance = new Chart(attemptsChartCanvas, {
        type: 'line',
        data: {
            labels: sessionDates,
            datasets: [{
                label: 'Total Ascends Per Session',
                data: totalAttemptsValues,
                borderColor: '#2f4f8f',
                backgroundColor: 'rgba(47, 79, 143, 0.12)',
                borderWidth: 2,
                tension: 0.25,
                pointRadius: 3,
                pointHoverRadius: 5,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return `Total Ascends: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Session Date (MM-DD)'
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    },
                    title: {
                        display: true,
                        text: 'Total Ascends'
                    }
                }
            }
        }
    });
}


async function loadAvgGradeTrendChart() {
    const userId = localStorage.getItem('userId');


    try {
        const response = await fetch(`${CHART_SERVER_URL}/api/metrics/avgGradeTrend`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId: userId })
        });

        const responseData = await response.json();

        if (!response.ok) {
            console.error(responseData.error);
            return;
        }

        const sessionDates = responseData.sessionDates;
        const avgGradeValues = responseData.avgGradeValues;

        if (sessionDates.length === 0 || avgGradeValues.length === 0) {
            avgGradeChartInstance = removeChart(avgGradeChartInstance);
            return;
        }

        renderAvgGradeChart(sessionDates, avgGradeValues);
    } catch (error) {
        console.error('Load avg grade trend chart error:', error);
    }
}


async function loadBestGradeTrendChart() {
    const userId = localStorage.getItem('userId');


    try {
        const response = await fetch(`${CHART_SERVER_URL}/api/metrics/bestGradeTrend`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId: userId })
        });

        const responseData = await response.json();

        if (!response.ok) {
            console.error(responseData.error);
            return;
        }

        const sessionDates = responseData.sessionDates;
        const bestGradeValues = responseData.bestGradeValues;

        if (sessionDates.length === 0 || bestGradeValues.length === 0) {
            bestGradeChartInstance = removeChart(bestGradeChartInstance);
            return;
        }

        renderBestGradeChart(sessionDates, bestGradeValues);
    } catch (error) {
        console.error('Load best grade trend chart error:', error);
    }
}


async function loadAttemptsTrendChart() {
    const userId = localStorage.getItem('userId');

    try {
        const response = await fetch(`${CHART_SERVER_URL}/api/metrics/attemptsTrend`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId: userId })
        });

        const responseData = await response.json();

        if (!response.ok) {
            console.error(responseData.error);
            return;
        }

        const sessionDates = responseData.sessionDates;
        const totalAttemptsValues = responseData.totalAttemptsValues;

        if (sessionDates.length === 0 || totalAttemptsValues.length === 0) {
            attemptsChartInstance = removeChart(attemptsChartInstance);
            return;
        }

        renderAttemptsChart(sessionDates, totalAttemptsValues);
    } catch (error) {
        console.error('Load attempts trend chart error:', error);
    }
}


// Expose a single function for index.js to trigger when profile opens.
window.loadAvgGradeTrendChart = loadAvgGradeTrendChart;
window.loadBestGradeTrendChart = loadBestGradeTrendChart;
window.loadAttemptsTrendChart = loadAttemptsTrendChart;
