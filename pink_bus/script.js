// ========================================
// 1. AVAILABLE BUS DATASETS
// ========================================

// Each entry represents one CSV file.
// The route and direction determine its filename.

const busDatasets = [
    ["Q01", "A"],
    ["Q01", "B"],
    ["Q02", "L"],
    ["Q03", "L"],
    ["Q04", "A"],
    ["Q04", "B"],
    ["Q05", "A"],
    ["Q05", "B"],
    ["Q06", "A"],
    ["Q06", "B"],
    ["Q07", "A"],
    ["Q07", "B"],
    ["Q08", "A"],
    ["Q08", "B"],
    ["Q09", "A"],
    ["Q09", "B"],
    ["Q10", "A"],
    ["Q10", "B"],
    ["Q11", "L"],
    ["Q12", "L"],
    ["Q13", "A"],
    ["Q13", "B"],
    ["Q14", "A"],
    ["Q14", "B"],
    ["Q15", "L"],
    ["Q16", "L"]
];


// ========================================
// 2. GET HTML ELEMENTS
// ========================================

const routeSelect = document.getElementById("routeSelect");
const directionSelect = document.getElementById("directionSelect");

const routeResults = document.getElementById("routeResults");
const routeOverview = document.getElementById("routeOverview");

const statusMessage = document.getElementById("statusMessage");


// ========================================
// 3. STORE CURRENT BUS DATA
// ========================================

// This variable stores the CSV data currently loaded.

let currentBusData = [];

// These counters prevent older requests from
// overwriting newer selections.

let csvRequestId = 0;
let overviewRequestId = 0;


// ========================================
// 4. INITIALISE ROUTE DROPDOWN
// ========================================

// Get all unique route names.

const routes = [...new Set(
    busDatasets.map(dataset => dataset[0])
)];

// Add routes to the dropdown.

routes.forEach(route => {

    const option = document.createElement("option");

    option.value = route;
    option.textContent = route;

    routeSelect.appendChild(option);

});


// ========================================
// 5. HELPER: PARSE CSV DATA
// ========================================

function parseBusCSV(csvText) {

    const parsedData = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        transformHeader: header => header.trim(),
        transform: value => value.trim()
    });

    if (parsedData.errors.length > 0) {
        console.warn("CSV parsing warnings:", parsedData.errors);
    }

    return parsedData.data.filter(row => {
        return Object.values(row).some(value => value !== "");
    });

}


// ========================================
// 6. LOAD ROUTE OVERVIEW
// ========================================

async function loadRouteOverview(route) {

    // Identify this particular overview request.

    const requestId = ++overviewRequestId;

    // Clear previous overview.

    routeOverview.innerHTML = "";

    const directions = busDatasets
        .filter(dataset => dataset[0] === route)
        .map(dataset => dataset[1]);

    routeOverview.innerHTML =
        '<p class="placeholder">Loading route information...</p>';

    // Load all direction CSV files for this route.

    const routeInformation = await Promise.all(

        directions.map(async direction => {

            const filename = `${route}_bus_${direction}.csv`;

            const filepath = `../data_set/${filename}`;

            try {

                const response = await fetch(filepath);

                if (!response.ok) {
                    throw new Error(`Could not load ${filename}`);
                }

                const csvText = await response.text();

                const busData = parseBusCSV(csvText);

                if (busData.length === 0) {
                    throw new Error("No bus data found.");
                }

                // Extract station names.

                const stations = busData
                    .map(row => row.Station)
                    .filter(station => station);

                if (stations.length === 0) {
                    throw new Error("No checkpoints found.");
                }

                return {
                    direction: direction,
                    firstStation: stations[0],
                    lastStation: stations[stations.length - 1],
                    error: null
                };

            } catch (error) {

                console.error(error);

                return {
                    direction: direction,
                    error: error.message
                };

            }

        })

    );

    // Ignore outdated requests.

    if (requestId !== overviewRequestId) {
        return;
    }

    // Display route overview.

    routeOverview.innerHTML = "";

    routeInformation.forEach(info => {

        if (info.error) {

            const errorCard = document.createElement("div");

            errorCard.className = "overview-card";

            errorCard.textContent =
                `Direction ${info.direction}: Unable to load route information.`;

            routeOverview.appendChild(errorCard);

            return;

        }

        const card = createOverviewCard(info);

        routeOverview.appendChild(card);

    });

}


// ========================================
// 7. CREATE ROUTE OVERVIEW CARD
// ========================================

function createOverviewCard(info) {

    const card = document.createElement("div");

    card.className = "overview-card";

    // Direction label.

    const directionLabel = document.createElement("h3");

    directionLabel.textContent =
        info.direction === "L"
            ? "Loop Route"
            : `Direction ${info.direction}`;

    card.appendChild(directionLabel);

    // Starting checkpoint.

    const start = document.createElement("div");

    start.className = "overview-stop";

    const startLabel = document.createElement("span");

    startLabel.className = "stop-label";
    startLabel.textContent = "FIRST CHECKPOINT";

    const startName = document.createElement("strong");

    startName.textContent = info.firstStation;

    start.appendChild(startLabel);
    start.appendChild(startName);

    card.appendChild(start);

    // Arrow or loop indicator.

    const indicator = document.createElement("div");

    if (info.direction === "L") {

        indicator.className = "route-indicator loop-indicator";

        indicator.textContent = "↻ Loop";

    } else {

        indicator.className = "route-indicator";

        indicator.textContent = "↓";

    }

    card.appendChild(indicator);

    // Last checkpoint.

    const end = document.createElement("div");

    end.className = "overview-stop";

    const endLabel = document.createElement("span");

    endLabel.className = "stop-label";
    endLabel.textContent = "LAST CHECKPOINT";

    const endName = document.createElement("strong");

    endName.textContent = info.lastStation;

    end.appendChild(endLabel);
    end.appendChild(endName);

    card.appendChild(end);

    return card;

}


// ========================================
// 8. UPDATE DIRECTION DROPDOWN
// ========================================

routeSelect.addEventListener("change", () => {

    const selectedRoute = routeSelect.value;

    // Invalidate any previous pending requests.

    csvRequestId++;
    overviewRequestId++;

    // Reset direction dropdown.

    directionSelect.innerHTML =
        '<option value="">Select direction</option>';

    directionSelect.disabled = true;

    // Reset previous bus information.

    currentBusData = [];

    routeResults.innerHTML =
        '<p class="placeholder">Your bus checkpoints will appear here.</p>';

    routeOverview.innerHTML =
        '<p class="placeholder">Select a bus route to view its direction.</p>';

    if (!selectedRoute) {

        statusMessage.textContent = "Please select a bus route.";

        return;

    }

    // Find available directions for this route.

    const directions = busDatasets
        .filter(dataset => dataset[0] === selectedRoute)
        .map(dataset => dataset[1]);

    // Add available directions.

    directions.forEach(direction => {

        const option = document.createElement("option");

        option.value = direction;

        option.textContent =
            direction === "L"
                ? "L - Loop"
                : `Direction ${direction}`;

        directionSelect.appendChild(option);

    });

    directionSelect.disabled = false;

    statusMessage.textContent =
        `Route ${selectedRoute} selected. Please choose a direction.`;

    // Load the route overview automatically.

    loadRouteOverview(selectedRoute);

});


// ========================================
// 9. LOAD CSV FILE
// ========================================

directionSelect.addEventListener("change", async () => {

    const route = routeSelect.value;
    const direction = directionSelect.value;

    if (!route || !direction) {
        return;
    }

    // Identify this particular CSV request.

    const requestId = ++csvRequestId;

    // Construct the CSV filename.

    const filename = `${route}_bus_${direction}.csv`;

    const filepath = `../data_set/${filename}`;

    statusMessage.textContent = `Loading ${filename}...`;

    routeResults.innerHTML = "";

    currentBusData = [];

    try {

        const response = await fetch(filepath);

        if (!response.ok) {
            throw new Error(`Could not load ${filename}.`);
        }

        const csvText = await response.text();

        // Convert CSV text into JavaScript objects.

        const parsedData = parseBusCSV(csvText);

        // Ignore an older request if the user has
        // already selected another direction.

        if (requestId !== csvRequestId) {
            return;
        }

        currentBusData = parsedData;

        if (currentBusData.length === 0) {
            throw new Error("The CSV file contains no bus data.");
        }

        // Display checkpoints.

        displayCheckpoints();

        statusMessage.textContent =
            `Successfully loaded ${route}, direction ${direction}.`;

    } catch (error) {

        if (requestId !== csvRequestId) {
            return;
        }

        console.error(error);

        statusMessage.textContent = error.message;

        routeResults.innerHTML =
            '<p class="error-message">Unable to load bus checkpoints.</p>';

    }

});


// ========================================
// 10. DISPLAY CHECKPOINTS
// ========================================

function displayCheckpoints() {

    routeResults.innerHTML = "";

    const checkpointList = document.createElement("div");

    checkpointList.className = "checkpoint-list";

    currentBusData.forEach((row, index) => {

        const stationName = row.Station;

        if (!stationName) {
            return;
        }

        // Create a container for each checkpoint.

        const checkpoint = document.createElement("div");

        checkpoint.className = "checkpoint";

        // Create the location button.

        const button = document.createElement("button");

        button.className = "checkpoint-button";

        button.textContent = `${index + 1}. ${stationName}`;

        // Create a container for departure times.

        const departureContainer = document.createElement("div");

        departureContainer.className = "inline-departures";

        departureContainer.style.display = "none";

        // Clicking the location button.

        button.addEventListener("click", () => {

            // Close all other checkpoints.

            document.querySelectorAll(".inline-departures")
                .forEach(item => item.style.display = "none");

            document.querySelectorAll(".checkpoint-button")
                .forEach(item => item.classList.remove("active"));

            // Toggle the selected checkpoint.

            const isClosed =
                departureContainer.style.display === "none";

            if (isClosed) {

                departureContainer.style.display = "block";

                button.classList.add("active");

                displayDepartures(row, departureContainer);

            } else {

                departureContainer.style.display = "none";

                button.classList.remove("active");

            }

        });

        // Put the button and departure container together.

        checkpoint.appendChild(button);

        checkpoint.appendChild(departureContainer);

        checkpointList.appendChild(checkpoint);

    });

    routeResults.appendChild(checkpointList);

}


// ========================================
// 11. DISPLAY DEPARTURE TIMES
// ========================================

function displayDepartures(row, container) {

    container.innerHTML = "";

    // Extract all departure times from this CSV row.

    const departures = Object.entries(row)
        .filter(([key, value]) => {
            return key.startsWith("Departure") && value;
        })
        .map(([key, value]) => value);

    if (departures.length === 0) {

        container.textContent =
            "No departure times available for this checkpoint.";

        return;

    }

    // Create departure-time grid.

    const departureList = document.createElement("div");

    departureList.className = "departure-list";

    departures.forEach(time => {

        const card = document.createElement("div");

        card.className = "departure-card";

        card.textContent = time;

        departureList.appendChild(card);

    });

    container.appendChild(departureList);

}