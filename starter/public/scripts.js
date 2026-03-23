/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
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

// Fetches data from the demotable and displays it.
// async function fetchAndDisplayUsers() {
//     const tableElement = document.getElementById('demotable');
//     const tableBody = tableElement.querySelector('tbody');

//     const response = await fetch('/demotable', {
//         method: 'GET'
//     });

//     const responseData = await response.json();
//     const demotableContent = responseData.data;

//     // Always clear old, already fetched data before new fetching process.
//     if (tableBody) {
//         tableBody.innerHTML = '';
//     }

//     demotableContent.forEach(user => {
//         const row = tableBody.insertRow();
//         user.forEach((field, index) => {
//             const cell = row.insertCell(index);
//             cell.textContent = field;
//         });
//     });
// }

// // This function resets or initializes the demotable.
// async function resetDemotable() {
//     const response = await fetch("/initiate-demotable", {
//         method: 'POST'
//     });
//     const responseData = await response.json();

//     if (responseData.success) {
//         const messageElement = document.getElementById('resetResultMsg');
//         messageElement.textContent = "demotable initiated successfully!";
//         fetchTableData();
//     } else {
//         alert("Error initiating table!");
//     }
// }

// // Inserts new records into the demotable.
// async function insertDemotable(event) {
//     event.preventDefault();

//     const idValue = document.getElementById('insertId').value;
//     const nameValue = document.getElementById('insertName').value;

//     const response = await fetch('/insert-demotable', {
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({
//             id: idValue,
//             name: nameValue
//         })
//     });

//     const responseData = await response.json();
//     const messageElement = document.getElementById('insertResultMsg');

//     if (responseData.success) {
//         messageElement.textContent = "Data inserted successfully!";
//         fetchTableData();
//     } else {
//         messageElement.textContent = "Error inserting data!";
//     }
// }

// // Updates names in the demotable.
// async function updateNameDemotable(event) {
//     event.preventDefault();

//     const oldNameValue = document.getElementById('updateOldName').value;
//     const newNameValue = document.getElementById('updateNewName').value;

//     const response = await fetch('/update-name-demotable', {
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({
//             oldName: oldNameValue,
//             newName: newNameValue
//         })
//     });

//     const responseData = await response.json();
//     const messageElement = document.getElementById('updateNameResultMsg');

//     if (responseData.success) {
//         messageElement.textContent = "Name updated successfully!";
//         fetchTableData();
//     } else {
//         messageElement.textContent = "Error updating name!";
//     }
// }

// // Counts rows in the demotable.
// // Modify the function accordingly if using different aggregate functions or procedures.
// async function countDemotable() {
//     const response = await fetch("/count-demotable", {
//         method: 'GET'
//     });

//     const responseData = await response.json();
//     const messageElement = document.getElementById('countResultMsg');

//     if (responseData.success) {
//         const tupleCount = responseData.count;
//         messageElement.textContent = `The number of tuples in demotable: ${tupleCount}`;
//     } else {
//         alert("Error in count demotable!");
//     }
// }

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

// async function selectRoutes(event) {
//     event.preventDefault();
//     const selectionString = document.getElementById("inputSelection").value;
//     if (selectionString === "") {
//         alert("No empty strings allowed");
//         return;
//     }
//     const response = await fetch("/route-selection", {
//         method: 'POST',
//         body: JSON.stringify({ query: selectionString }),
//         headers: { 'Content-Type': 'application/json' }
//     });
//     if (!response.ok) {
//         alert(`Error: Invalid Selection String. Example of valid selection string: name = "Sea Wall" or length > 9`);
//         return;
//     }
//     const responseData = await response.json();

//     const tableBody = document.getElementById('routeTableBody');
//     const tableHeaders = document.getElementById('resultHeaders');
//     const noResult = document.getElementById('noResults');

//     if (tableBody) tableBody.innerHTML = '';
//     if (tableHeaders) tableHeaders.innerHTML = '';
//     if (noResult) noResult.innerHTML = '';


//     // todo: fix messsage when no results are found
//     if (responseData.data.length === 0) {
//         const noResultsCell = document.createElement('div');
//         noResultsCell.textContent = "No results found";
//         noResult.appendChild(noResultsCell);
//         return;
//     }

//     const routes = responseData.data;

//     const headers = ["Route ID", "Name", "Length", "Location"];

//     const headRow = tableHeaders;
//     headers.forEach(header => {
//         const headerCell = document.createElement('th');
//         headerCell.textContent = header;
//         tableHeaders.appendChild(headerCell);
//     });

//     routes.forEach(route => {
//         const row = tableBody.insertRow();
//         route.forEach(field => {
//             const cell = row.insertCell();
//             cell.textContent = field;
//         });
//     });
// }

// async function updateEventTable(event) {
//     event.preventDefault();
//     const boxIDs = ["id", "name", "date", "type"];
//     projectionFields = [];
//     displayFields = [];
//     for (let id of boxIDs) {
//         if (document.getElementById(`${id}`).checked) {
//             projectionFields.push(document.getElementById(`${id}`).value);
//             displayFields.push(document.getElementById(`${id}`).name);
//         }
//     }

//     if (projectionFields.length === 0) {
//         alert("Please select at least one field");
//         return;
//     }

//     const response = await fetch("/event-projection", {
//         method: 'POST',
//         body: JSON.stringify({ projection: projectionFields }),
//         headers: { 'Content-Type': 'application/json' }
//     });

//     const responseData = await response.json();

//     const tableBody = document.getElementById('eventTableBody');
//     const tableHeaders = document.getElementById('eventField');

//     const events = responseData.data;

//     if (tableBody) tableBody.innerHTML = '';
//     if (tableHeaders) tableHeaders.innerHTML = '';


//     displayFields.forEach(projection => {
//         const headerCell = document.createElement('th');
//         headerCell.textContent = projection;
//         tableHeaders.appendChild(headerCell);
//     });

//     events.forEach(singleEvent => {
//         const row = tableBody.insertRow();
//         singleEvent.forEach(field => {
//             const cell = row.insertCell();
//             cell.textContent = field;
//         });
//     });
// }

// async function displayGrouping(event) {
//     event.preventDefault();

//     button = document.getElementById("groupButton");
//     if (button.value === "false") {
//         header.innerHTML = '';
//         body.innerHTML = '';
//         document.getElementById("groupButton").textContent = "Find Races";
//         button.value = "true";
//         return;
//     } else {
//         document.getElementById("groupButton").textContent = "Close";
//         button.value = "false";
//     }

//     const response = await fetch("/city-grouping", {
//         method: 'GET',
//         headers: { 'Content-Type': 'application/json' }
//     });
//     groupings = await response.json();
//     groupData = groupings.data;

//     header = document.getElementById("groupingHeaders");
//     body = document.getElementById("groupingTableBody");

//     displayFields = ["City", "Longest Route"];
//     displayFields.forEach(field => {
//         const headerCell = document.createElement('th');
//         headerCell.textContent = field;
//         header.appendChild(headerCell);
//     });

//     groupData.forEach(singleEvent => {
//         const row = body.insertRow();
//         singleEvent.forEach(field => {
//             const cell = row.insertCell();
//             cell.textContent = field;
//         });
//     });

// }







// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = function () {
    checkDbConnection();
    // fetchTableData();
    fetchAndDisplayEventInfo();
    fetchAndDisplayEventTypes();
    fetchAndDisplayRunners();
    fetchAndDisplayChallenges();
    fetchAndDisplayRunsInChallenge();
    // document.getElementById("resetDemotable").addEventListener("click", resetDemotable);
    // document.getElementById("insertDemotable").addEventListener("submit", insertDemotable);
    // document.getElementById("updataNameDemotable").addEventListener("submit", updateNameDemotable);
    // document.getElementById("countDemotable").addEventListener("click", countDemotable);
    document.getElementById('insertEventInfo').addEventListener('submit', insertEventInfo);
    document.getElementById('updateRunnerForm').addEventListener('submit', updateRunner);
    document.getElementById('deleteChallengeForm').addEventListener('submit', deleteChallenge);
    // document.getElementById("selectRouteForm").addEventListener("submit", selectRoutes);
    // document.getElementById("eventProjection").addEventListener("submit", updateEventTable);
    // document.getElementById("groupingForm").addEventListener("submit", displayGrouping);
};

// General function to refresh the displayed table data. 
// You can invoke this after any table-modifying operation to keep consistency.
// function fetchTableData() {
//     fetchAndDisplayUsers();
// }
