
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

const statusMessage = document.getElementById("statusMessage");


// ========================================
// 3. STORE CURRENT BUS DATA
// ========================================

// This variable stores the CSV data currently loaded.

let currentBusData = [];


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
// 5. UPDATE DIRECTION DROPDOWN
// ========================================

routeSelect.addEventListener("change", () => {

    const selectedRoute = routeSelect.value;

    // Reset direction dropdown.

    directionSelect.innerHTML =
        '<option value="">Select direction</option>';

    directionSelect.disabled = true;

    // Reset previous bus information.

    currentBusData = [];

    routeResults.innerHTML = "";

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
        option.textContent = direction;

        directionSelect.appendChild(option);

    });

    directionSelect.disabled = false;

    statusMessage.textContent =
        `Route ${selectedRoute} selected. Please choose a direction.`;

});


// ========================================
// 6. LOAD CSV FILE
// ========================================

directionSelect.addEventListener("change", async () => {

    const route = routeSelect.value;
    const direction = directionSelect.value;

    if (!route || !direction) {
        return;
    }

    // Construct the CSV filename.

    const filename = `${route}_bus_${direction}.csv`;

    const filepath = `../data_set/${filename}`;

    statusMessage.textContent = `Loading ${filename}...`;

    routeResults.innerHTML = "";

    try {

        const response = await fetch(filepath);

        if (!response.ok) {
            throw new Error(`Could not load ${filename}.`);
        }

        const csvText = await response.text();

        // Convert CSV text into JavaScript objects.

        const parsedData = Papa.parse(csvText, {
            header: true,
            skipEmptyLines: true,
            transformHeader: header => header.trim(),
            transform: value => value.trim()
        });

        if (parsedData.errors.length > 0) {
            console.warn("CSV parsing warnings:", parsedData.errors);
        }

        currentBusData = parsedData.data.filter(row => {
            return Object.values(row).some(value => value !== "");
        });

        if (currentBusData.length === 0) {
            throw new Error("The CSV file contains no bus data.");
        }

        // Display checkpoints.

        displayCheckpoints();

        statusMessage.textContent =
            `Successfully loaded ${route}, direction ${direction}.`;

    } catch (error) {

        console.error(error);

        statusMessage.textContent = error.message;

        routeResults.innerHTML =
            '<p class="error-message">Unable to load bus checkpoints.</p>';

    }

});

// ========================================
// 7. DISPLAY CHECKPOINTS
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

            const isClosed = departureContainer.style.display === "none";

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
// 8. DISPLAY DEPARTURE TIMES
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