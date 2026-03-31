/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 */


// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    const statusElem = document.getElementById('dbStatus');
    const loadingGifElem = document.getElementById('loadingGif');

    const response = await fetch('/check-db-connection', {
        method: "GET"
    });

    // Hide the loading GIF once the response is received.
    loadingGifElem.style.display = 'none';
    // Display the statusElem's text in the placeholder.
    statusElem.style.display = 'inline';

    response.text()
        .then((text) => {
            statusElem.textContent = text;
        })
        .catch((error) => {
            statusElem.textContent = 'connection timed out';  // Adjust error handling if required.
        });
}


async function fetchAndDisplayEventInfo() {

    const tableBody = document.getElementById('eventInfoTableBody');

    const response = await fetch('/event-info', {
        method: 'GET'
    });

    const responseData = await response.json();
    const eventInfoContent = responseData.data;
    // console.log('EventInfo concent:', eventInfoContent); 


    if (tableBody) {
        tableBody.innerHTML = '';
    }

    eventInfoContent.forEach(event => {
        const row = tableBody.insertRow();
        event.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });
}

async function fetchAndDisplayEventTypes() {
    const tableBody = document.getElementById('eventTypesTableBody');

    const response = await fetch('/event-types', {
        method: 'GET'
    });

    const responseData = await response.json();
    const eventTypesContent = responseData.data;
    // console.log('EventTypes content:', eventTypesContent); 


    if (tableBody) {
        tableBody.innerHTML = '';
    }

    eventTypesContent.forEach(eventType => {
        const row = tableBody.insertRow();
        eventType.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });
}

async function insertEventInfo(event) {
    event.preventDefault();
    const eventData = {
        event_id: document.getElementById('eventId').value,
        name: document.getElementById('eventName').value,
        run_date: document.getElementById('runDate').value,
        type: document.getElementById('eventType').value,
        location: document.getElementById('eventLocation').value,
    };

    const response = await fetch('/insert-event-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
    });

    const resultMsg = document.getElementById('insertEventInfoMsg');
    if (response.ok) {
        resultMsg.textContent = "Event inserted successfully!";

        fetchAndDisplayEventInfo();
        fetchAndDisplayEventTypes();
    } else {
        resultMsg.textContent = "Error inserting event.";
    }
}

async function fetchAndDisplayRunners() {
    const selectElement = document.getElementById('selectRunner');
    const tableBody = document.getElementById('runnerTableBody');


    const response = await fetch('/runners', {
        method: 'GET'
    });

    const responseData = await response.json();
    const runners = responseData.data;


    if (selectElement) selectElement.innerHTML = '';
    if (tableBody) tableBody.innerHTML = '';


    runners.forEach(runner => {
        const option = document.createElement('option');
        option.value = runner[0];
        option.textContent = `${runner[0]} - ${runner[4]}`;
        selectElement.appendChild(option);
    });


    runners.forEach(runner => {
        const row = tableBody.insertRow();
        runner.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
}

async function fetchAndDisplayRoutes() {
    const tableBody = document.getElementById('routeTableBody');


    const response = await fetch('/routes', {
        method: 'GET'
    });

    const responseData = await response.json();
    const routes = responseData.data;

    if (tableBody) tableBody.innerHTML = '';

    routes.forEach(route => {
        const row = tableBody.insertRow();
        route.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
}

async function updateRunner(event) {
    event.preventDefault();

    const userId = document.getElementById('selectRunner').value;
    const totalDistance = document.getElementById('updateTotalDistance').value;
    const totalRuns = document.getElementById('updateTotalRuns').value;
    const email = document.getElementById('updateEmail').value;

    const response = await fetch('/update-runner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, total_distance: totalDistance, total_runs: totalRuns, email: email })
    });

    const messageElement = document.getElementById('updateRunnerResultMsg');
    if (response.ok) {
        messageElement.textContent = "Runner updated successfully!";
        fetchAndDisplayRunners();
    } else {
        messageElement.textContent = "Error updating runner.";
    }
}

async function fetchAndDisplayChallenges() {
    const selectElement = document.getElementById("selectChallenge");
    const tableBody = document.getElementById("challengeTableBody");

    const response = await fetch('/challenges', {
        method: 'GET'
    });
    const responseData = await response.json();
    const challenges = responseData.data;

    selectElement.innerHTML = '';
    tableBody.innerHTML = '';

    challenges.forEach(challenge => {
        const option = document.createElement('option');
        option.value = challenge[0];
        option.textContent = `${challenge[1]} - Goal: ${challenge[2]}`;
        selectElement.appendChild(option);

        const row = tableBody.insertRow();
        challenge.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
}

async function deleteChallenge(event) {
    event.preventDefault();
    const challengeId = document.getElementById('selectChallenge').value;

    const response = await fetch('/delete-challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challenge_id: challengeId })
    });

    const messageElement = document.getElementById('deleteChallengeResultMsg');
    if (response.ok) {
        messageElement.textContent = 'Challenge deleted successfully!';
        fetchAndDisplayChallenges();
        fetchAndDisplayRunsInChallenge();
    } else {
        messageElement.textContent = 'Error deleting challenge.';
    }
}




async function fetchAndDisplayRunsInChallenge() {
    const tableBody = document.getElementById('runCountsTableBody');

    const response = await fetch('/runs-in-challenge', { method: 'GET' });
    const responseData = await response.json();
    const runs = responseData.data;

    tableBody.innerHTML = '';

    runs.forEach(run => {
        const row = tableBody.insertRow();
        run.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
}



// ---------------------------------------------------------------
// Initializes the webpage functionalities.
window.onload = function () {
    checkDbConnection();

    fetchAndDisplayEventInfo();
    fetchAndDisplayEventTypes();
    fetchAndDisplayRunners();
    fetchAndDisplayChallenges();
    fetchAndDisplayRunsInChallenge();
    document.getElementById('insertEventInfo').addEventListener('submit', insertEventInfo);
    document.getElementById('updateRunnerForm').addEventListener('submit', updateRunner);
    document.getElementById('deleteChallengeForm').addEventListener('submit', deleteChallenge);
};

