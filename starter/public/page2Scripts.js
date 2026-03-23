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

async function selectRoutes(event) {
    event.preventDefault();
    const selectionString = document.getElementById("inputSelection").value;
    if (selectionString === "") {
        alert("No empty strings allowed");
        return;
    }
    const response = await fetch("/route-selection", {
        method: 'POST',
        body: JSON.stringify({ query: selectionString }),
        headers: { 'Content-Type': 'application/json' }
    });
    if (!response.ok) {
        alert(`Error: Invalid Selection String. Example of valid selection string: name = "Sea Wall" or length > 9`);
        return;
    }
    const responseData = await response.json();

    const tableBody = document.getElementById('routeTableBody');
    const tableHeaders = document.getElementById('resultHeaders');
    const noResult = document.getElementById('noResults');

    if (tableBody) tableBody.innerHTML = '';
    if (tableHeaders) tableHeaders.innerHTML = '';
    if (noResult) noResult.innerHTML = '';

    if (responseData.data.length === 0) {
        const noResultsCell = document.createElement('div');
        noResultsCell.textContent = "No results found";
        noResult.appendChild(noResultsCell);
        return;
    }

    const routes = responseData.data;

    const headers = ["Route ID", "Name", "Length", "Location"];

    const headRow = tableHeaders;
    headers.forEach(header => {
        const headerCell = document.createElement('th');
        headerCell.textContent = header;
        tableHeaders.appendChild(headerCell);
    });

    routes.forEach(route => {
        const row = tableBody.insertRow();
        route.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
}

async function updateEventTable(event) {
    event.preventDefault();
    const boxIDs = ["id", "name", "date", "type"];
    projectionFields = [];
    displayFields = [];
    for (let id of boxIDs) {
        if (document.getElementById(`${id}`).checked) {
            projectionFields.push(document.getElementById(`${id}`).value);
            displayFields.push(document.getElementById(`${id}`).name);
        }
    }

    if (projectionFields.length === 0) {
        alert("Please select at least one field");
        return;
    }

    const response = await fetch("/event-projection", {
        method: 'POST',
        body: JSON.stringify({ projection: projectionFields }),
        headers: { 'Content-Type': 'application/json' }
    });

    const responseData = await response.json();

    const tableBody = document.getElementById('eventTableBody');
    const tableHeaders = document.getElementById('eventField');

    const events = responseData.data;

    if (tableBody) tableBody.innerHTML = '';
    if (tableHeaders) tableHeaders.innerHTML = '';


    displayFields.forEach(projection => {
        const headerCell = document.createElement('th');
        headerCell.textContent = projection;
        tableHeaders.appendChild(headerCell);
    });

    events.forEach(singleEvent => {
        const row = tableBody.insertRow();
        singleEvent.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
}

async function displayGrouping(event) {
    event.preventDefault();

    button = document.getElementById("groupButton");
    if (button.value === "false") {
        header.innerHTML = '';
        body.innerHTML = '';
        document.getElementById("groupButton").textContent = "Find Races";
        button.value = "true";
        return;
    } else {
        document.getElementById("groupButton").textContent = "Close";
        button.value = "false";
    }

    const response = await fetch("/city-grouping", {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
    });
    groupings = await response.json();
    groupData = groupings.data;

    header = document.getElementById("groupingHeaders");
    body = document.getElementById("groupingTableBody");

    displayFields = ["City", "Longest Route"];
    displayFields.forEach(field => {
        const headerCell = document.createElement('th');
        headerCell.textContent = field;
        header.appendChild(headerCell);
    });

    groupData.forEach(singleEvent => {
        const row = body.insertRow();
        singleEvent.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });

}

async function fetchJoin(event) {
    event.preventDefault();

    const selectFilter = document.getElementById("selectFilter");
    let join = selectFilter.options[selectFilter.selectedIndex].value;
    let value = document.getElementById("selectInput").value;

    const response = await fetch("/join", {
        method: 'POST',
        body: JSON.stringify({ join: join, value: value }),
        headers: { 'Content-Type': 'application/json' }
    }
    )

    const responseData = await response.json();

    const tableBody = document.getElementById('joinTableBody');
    const tableHeaders = document.getElementById('joinHeaders');

    const events = responseData.data;

    if (tableBody) tableBody.innerHTML = '';
    if (tableHeaders) tableHeaders.innerHTML = '';

    displayFields = ["Runner", "Total Runs", "Event Name", "Event Date", "Event Type"];

    displayFields.forEach(field => {
        const headerCell = document.createElement('th');
        headerCell.textContent = field;
        tableHeaders.appendChild(headerCell);
    });

    events.forEach(singleEvent => {
        const row = tableBody.insertRow();
        singleEvent.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
}

async function displayAggHave(event) {
    event.preventDefault();

    const button = document.getElementById("aggHaveButton");
    const header = document.getElementById("aggHaveHeader");
    const body = document.getElementById("aggHaveTableBody");
    
    if (button.value === "false") {
        header.innerHTML = '';
        body.innerHTML = '';
        button.textContent = "Find Competition";
        button.value = "true";
        return;
    } else {
        button.textContent = "Close";
        button.value = "false";
    }

    try {
    const response = await fetch("agg-have", {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
    });
    aggHave = await response.json();
    aggHaveData = aggHave.data;

    displayFields = ["User Name", "Challanges Completed"];
    displayFields.forEach(field => {
        const headerCell = document.createElement('th');
        headerCell.textContent = field;
        header.appendChild(headerCell);
    });

    aggHaveData.forEach(singleEvent => {
        const row = body.insertRow();
        singleEvent.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
} catch (err) {
    console.error("Error fetching aggregation data:", err);
}
}

async function displayAggNested(event) {
    event.preventDefault();

    const button = document.getElementById("aggNestedButton");
    const header = document.getElementById("aggNestedHeader");
    const body = document.getElementById("aggNestedTableBody");
    
    if (button.value === "false") {
        header.innerHTML = '';
        body.innerHTML = '';
        button.textContent = "Find Longest Routes";
        button.value = "true";
        return;
    } else {
        button.textContent = "Close";
        button.value = "false";
    }

    try {
    const response = await fetch("agg-nested", {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
    });
    aggNested = await response.json();
    aggNestedData = aggNested.data;

    displayFields = ["Location", "Avg Route Length (km)"];
    displayFields.forEach(field => {
        const headerCell = document.createElement('th');
        headerCell.textContent = field;
        header.appendChild(headerCell);
    });

    aggNestedData.forEach(singleEvent => {
        const row = body.insertRow();
        singleEvent.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
} catch (err) {
    console.error("Error fetching aggregation data:", err);
}
}

async function displayDiv(event) {
    event.preventDefault();

    const button = document.getElementById("divButton");
    const header = document.getElementById("divHeader");
    const body = document.getElementById("divTableBody");
    
    if (button.value === "false") {
        header.innerHTML = '';
        body.innerHTML = '';
        button.textContent = "Find Runners Who have Completed all Challenges";
        button.value = "true";
        return;
    } else {
        button.textContent = "Close";
        button.value = "false";
    }

    try {
    const response = await fetch("div-nested", {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
    });
    div = await response.json();
    divData = div.data;
    console.log("divData:");
    console.log(divData);

    displayFields = ["Name", "Number of Challenges"];
    displayFields.forEach(field => {
        const headerCell = document.createElement('th');
        headerCell.textContent = field;
        header.appendChild(headerCell);
    });

    divData.forEach(singleEvent => {
        const row = body.insertRow();
        singleEvent.forEach(field => {
            const cell = row.insertCell();
            cell.textContent = field;
        });
    });
} catch (err) {
    console.error("Error fetching division query data:", err);
}
}






// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = function () {
    checkDbConnection();
    document.getElementById("selectRouteForm").addEventListener("submit", selectRoutes);
    document.getElementById("eventProjection").addEventListener("submit", updateEventTable);
    document.getElementById("groupingForm").addEventListener("submit", displayGrouping);
    document.getElementById("joinForm").addEventListener("submit", fetchJoin);
    document.getElementById("aggHaveForm").addEventListener("submit", displayAggHave);
    document.getElementById("aggNestedForm").addEventListener("submit", displayAggNested);
    document.getElementById("divForm").addEventListener("submit", displayDiv);
};


