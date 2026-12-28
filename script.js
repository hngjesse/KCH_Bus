
// Temporary bus database
const buses = [
    {
        id: "BUS001",
        route: "City Centre",
        destination: "Central Terminal",
        status: "Operating",
        arrival: "10 minutes"
    },
    {
        id: "BUS002",
        route: "University",
        destination: "University Campus",
        status: "Delayed",
        arrival: "25 minutes"
    },
    {
        id: "BUS003",
        route: "Airport",
        destination: "Airport Terminal",
        status: "Offline",
        arrival: "N/A"
    }
];

// Search function
function searchBus() {

    const query = document
        .getElementById("busSearch")
        .value
        .trim()
        .toLowerCase();

    const results = document
        .getElementById("busResults");

    const found = buses.filter(bus =>
        bus.id.toLowerCase().includes(query) ||
        bus.route.toLowerCase().includes(query) ||
        bus.destination.toLowerCase().includes(query)
    );

    if (query === "") {
        results.innerHTML = "<p>Please enter a search term.</p>";
        return;
    }

    if (found.length === 0) {
        results.innerHTML = "<p>No bus found.</p>";
        return;
    }

    results.innerHTML = found.map(bus => `
        <div class="bus-card">

            <h3>${bus.id}</h3>

            <p>Route: ${bus.route}</p>

            <p>Destination: ${bus.destination}</p>

            <p>
                Status:
                <strong class="${bus.status.toLowerCase()}">
                    ${bus.status}
                </strong>
            </p>

            <p>Estimated Arrival: ${bus.arrival}</p>

        </div>
    `).join("");


    // Search function// Search function
    // Search function// Search function
    // Search function// Search function

    // Search function// Search function
    // Search function// Search function
    // Search function// Search function

    // Search function// Search function
    // Search function// Search function
    // Search function// Search function

    // Search function// Search function
    // Search function// Search function
    // Search function// Search function
}
