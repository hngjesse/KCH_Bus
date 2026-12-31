
// ========================================
// 1. AVAILABLE BUS DATASETS
// ========================================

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

const locationSearch = document.getElementById("locationSearch");
const locationSearchButton =
    document.getElementById("locationSearchButton");

const locationSearchStatus =
    document.getElementById("locationSearchStatus");

const locationSearchResults =
    document.getElementById("locationSearchResults");


// ========================================
// 3. STORE CURRENT BUS DATA
// ========================================

let currentBusData = [];

let csvRequestId = 0;
let overviewRequestId = 0;
let locationSearchRequestId = 0;

// Cache CSV files after loading them.
// This avoids downloading the same file repeatedly.

const busDataCache = new Map();


// ========================================
// 4. INITIALISE ROUTE DROPDOWN
// ========================================

const routes = [...new Set(
    busDatasets.map(dataset => dataset[0])
)];

routes.forEach(route => {

    const option = document.createElement("option");

    option.value = route;
    option.textContent = route;

    routeSelect.appendChild(option);

});


// ========================================
// 5. PARSE CSV DATA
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
// 6. LOAD CSV DATA WITH CACHE
// ========================================

async function loadBusDataset(route, direction) {

    const key = `${route}_${direction}`;

    // If the CSV has already been requested,
    // return the existing cached request or data.

    if (busDataCache.has(key)) {
        return busDataCache.get(key);
    }

    const filename = `${route}_bus_${direction}.csv`;

    const filepath = `../data_set/pink_route/${filename}`;

    const request = (async () => {

        const response = await fetch(filepath);

        if (!response.ok) {
            throw new Error(`Could not load ${filename}.`);
        }

        const csvText = await response.text();

        const data = parseBusCSV(csvText);

        if (data.length === 0) {
            throw new Error(`${filename} contains no bus data.`);
        }

        return data;

    })();

    busDataCache.set(key, request);

    try {

        return await request;

    } catch (error) {

        // Remove failed requests from the cache
        // so that they can be retried later.

        busDataCache.delete(key);

        throw error;

    }

}


// ========================================
// 7. SEARCH LOCATION ACROSS ALL CSV FILES
// ========================================

async function searchLocation() {

    const query = locationSearch.value.trim();

    if (!query) {

        locationSearchStatus.textContent =
            "Please enter a checkpoint name.";

        locationSearchResults.innerHTML = "";

        return;

    }

    // Identify this particular search.

    const requestId = ++locationSearchRequestId;

    locationSearchButton.disabled = true;

    locationSearchStatus.textContent =
        "Searching all bus routes...";

    locationSearchResults.innerHTML = "";

    try {

        // Load every available CSV file.

        const searchResults = await Promise.all(

            busDatasets.map(async dataset => {

                const route = dataset[0];
                const direction = dataset[1];

                try {

                    const busData =
                        await loadBusDataset(route, direction);

                    // Search the Station column.

                    const matches = busData
                        .map((row, index) => {

                            return {
                                station: row.Station,
                                checkpointNumber: index + 1,
                                route: route,
                                direction: direction
                            };

                        })
                        .filter(item => {

                            if (!item.station) {
                                return false;
                            }

                            return item.station
                                .toLowerCase()
                                .includes(query.toLowerCase());

                        });

                    return {
                        matches: matches,
                        error: null
                    };

                } catch (error) {

                    console.error(error);

                    return {
                        matches: [],
                        error: error.message
                    };

                }

            })

        );

        // Ignore an older search if a newer one exists.

        if (requestId !== locationSearchRequestId) {
            return;
        }

        // Combine all matching locations.

        const matches = searchResults.flatMap(result => {
            return result.matches;
        });

        displayLocationSearchResults(matches);

        const failedFiles = searchResults.filter(result => {
            return result.error !== null;
        }).length;

        if (matches.length === 0) {

            locationSearchStatus.textContent =
                `No bus checkpoints found matching "${query}".`;

        } else {

            locationSearchStatus.textContent =
                `Found ${matches.length} matching checkpoint(s).`;

        }

        if (failedFiles > 0) {

            locationSearchStatus.textContent +=
                ` Warning: ${failedFiles} dataset(s) could not be loaded.`;

        }

    } catch (error) {

        if (requestId !== locationSearchRequestId) {
            return;
        }

        console.error(error);

        locationSearchStatus.textContent =
            "An error occurred while searching for the location.";

    } finally {

        if (requestId === locationSearchRequestId) {
            locationSearchButton.disabled = false;
        }

    }

}


// ========================================
// 8. DISPLAY LOCATION SEARCH RESULTS
// ========================================

function displayLocationSearchResults(matches) {

    locationSearchResults.innerHTML = "";

    if (matches.length === 0) {

        locationSearchResults.innerHTML =
            '<p class="placeholder">No matching bus routes found.</p>';

        return;

    }

    // Create result list.

    const resultList = document.createElement("div");

    resultList.className = "location-result-list";

    matches.forEach(match => {

        const card = document.createElement("div");

        card.className = "location-result-card";

        // Location name.

        const stationName = document.createElement("h3");

        stationName.textContent = match.station;

        // Route information.

        const routeInformation = document.createElement("p");

        routeInformation.textContent =
            `Route ${match.route} | Direction ${match.direction}`;

        if (match.direction === "L") {
            routeInformation.textContent =
                `Route ${match.route} | Loop route`;
        }

        // Checkpoint number.

        const checkpointInformation = document.createElement("p");

        checkpointInformation.className = "checkpoint-number";

        checkpointInformation.textContent =
            `Checkpoint ${match.checkpointNumber}`;

        // Select route button.

        const selectButton = document.createElement("button");

        selectButton.className = "select-route-button";

        selectButton.textContent = "View Bus Schedule";

        selectButton.addEventListener("click", () => {

            selectBusRoute(match);

        });

        card.appendChild(stationName);
        card.appendChild(routeInformation);
        card.appendChild(checkpointInformation);
        card.appendChild(selectButton);

        resultList.appendChild(card);

    });

    locationSearchResults.appendChild(resultList);

}


// ========================================
// 9. SELECT BUS ROUTE FROM SEARCH RESULT
// ========================================

function selectBusRoute(match) {

    // Select the matching bus route.

    routeSelect.value = match.route;

    // Trigger the existing route selection function.
    // This will populate the direction dropdown.

    routeSelect.dispatchEvent(
        new Event("change")
    );

    // Select the matching direction.

    directionSelect.value = match.direction;

    // Trigger the existing direction selection function.
    // This will load the checkpoint list.

    directionSelect.dispatchEvent(
        new Event("change")
    );

    // Scroll to the bus checkpoint section.

    document.querySelector(".route-section").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// ========================================
// 10. SEARCH BUTTON EVENTS
// ========================================

locationSearchButton.addEventListener("click", searchLocation);

// Allow the user to press Enter to search.

locationSearch.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        searchLocation();

    }

});


// ========================================
// 11. LOAD ROUTE OVERVIEW
// ========================================

async function loadRouteOverview(route) {

    const requestId = ++overviewRequestId;

    routeOverview.innerHTML =
        '<p class="placeholder">Loading route information...</p>';

    const directions = busDatasets
        .filter(dataset => dataset[0] === route)
        .map(dataset => dataset[1]);

    const routeInformation = await Promise.all(

        directions.map(async direction => {

            try {

                const busData =
                    await loadBusDataset(route, direction);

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

                return {
                    direction: direction,
                    error: error.message
                };

            }

        })

    );

    if (requestId !== overviewRequestId) {
        return;
    }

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

        routeOverview.appendChild(
            createOverviewCard(info)
        );

    });

}


// ========================================
// 12. CREATE ROUTE OVERVIEW CARD
// ========================================

function createOverviewCard(info) {

    const card = document.createElement("div");

    card.className = "overview-card";

    const directionLabel = document.createElement("h3");

    directionLabel.textContent =
        info.direction === "L"
            ? "Loop Route"
            : `Direction ${info.direction}`;

    card.appendChild(directionLabel);

    // First checkpoint.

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

    // Direction indicator.

    const indicator = document.createElement("div");

    if (info.direction === "L") {

        indicator.className =
            "route-indicator loop-indicator";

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
// 13. UPDATE DIRECTION DROPDOWN
// ========================================

routeSelect.addEventListener("change", () => {

    const selectedRoute = routeSelect.value;

    csvRequestId++;
    overviewRequestId++;

    directionSelect.innerHTML =
        '<option value="">Select direction</option>';

    directionSelect.disabled = true;

    currentBusData = [];

    routeResults.innerHTML =
        '<p class="placeholder">Your bus checkpoints will appear here.</p>';

    routeOverview.innerHTML =
        '<p class="placeholder">Select a bus route to view its direction.</p>';

    if (!selectedRoute) {

        statusMessage.textContent =
            "Please select a bus route.";

        return;

    }

    const directions = busDatasets
        .filter(dataset => dataset[0] === selectedRoute)
        .map(dataset => dataset[1]);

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

    loadRouteOverview(selectedRoute);

});


// ========================================
// 14. LOAD SELECTED BUS CSV
// ========================================

directionSelect.addEventListener("change", async () => {

    const route = routeSelect.value;
    const direction = directionSelect.value;

    if (!route || !direction) {
        return;
    }

    const requestId = ++csvRequestId;

    statusMessage.textContent =
        `Loading ${route}_bus_${direction}.csv...`;

    routeResults.innerHTML = "";

    currentBusData = [];

    try {

        const busData =
            await loadBusDataset(route, direction);

        if (requestId !== csvRequestId) {
            return;
        }

        currentBusData = busData;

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
// 15. DISPLAY CHECKPOINTS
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

        const checkpoint = document.createElement("div");

        checkpoint.className = "checkpoint";

        const button = document.createElement("button");

        button.className = "checkpoint-button";

        button.textContent =
            `${index + 1}. ${stationName}`;

        const departureContainer = document.createElement("div");

        departureContainer.className = "inline-departures";

        departureContainer.style.display = "none";

        button.addEventListener("click", () => {

            // Close other checkpoints.

            document.querySelectorAll(".inline-departures")
                .forEach(item => {
                    item.style.display = "none";
                });

            document.querySelectorAll(".checkpoint-button")
                .forEach(item => {
                    item.classList.remove("active");
                });

            // Toggle selected checkpoint.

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

        checkpoint.appendChild(button);

        checkpoint.appendChild(departureContainer);

        checkpointList.appendChild(checkpoint);

    });

    routeResults.appendChild(checkpointList);

}


// ========================================
// 16. DISPLAY DEPARTURE TIMES
// ========================================

function displayDepartures(row, container) {

    container.innerHTML = "";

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
