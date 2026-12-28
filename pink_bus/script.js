
const routes = [
    {
        id: "P01",
        name: "Route 1",
        origin: "Origin A",
        destination: "Destination A",
        status: "Operating"
    },
    {
        id: "P02",
        name: "Route 2",
        origin: "Origin B",
        destination: "Destination B",
        status: "Operating"
    },
    {
        id: "P03",
        name: "Route 3",
        origin: "Origin C",
        destination: "Destination C",
        status: "Suspended"
    }
];

function displayRoutes(data) {

    const results = document.getElementById("routeResults");

    results.replaceChildren();

    if (data.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No routes found.";
        results.appendChild(message);
        return;
    }

    data.forEach(route => {

        const card = document.createElement("div");
        card.className = "route-card";

        const title = document.createElement("h3");
        title.textContent = route.name;

        const details = document.createElement("p");
        details.textContent =
            `${route.origin} → ${route.destination}`;

        const status = document.createElement("p");
        status.textContent = `Status: ${route.status}`;

        card.append(title, details, status);
        results.appendChild(card);
    });
}

function searchRoute() {

    const query = document
        .getElementById("routeSearch")
        .value
        .trim()
        .toLowerCase();

    const filtered = routes.filter(route =>
        route.id.toLowerCase().includes(query) ||
        route.name.toLowerCase().includes(query) ||
        route.origin.toLowerCase().includes(query) ||
        route.destination.toLowerCase().includes(query)
    );

    displayRoutes(filtered);
}

// Display all routes when page loads
displayRoutes(routes);
