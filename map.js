
// KCH_Bus Interactive Map

// Create map (Kuching, Sarawak)
const map = L.map('map').setView([1.5535, 110.3593], 13);

// Load OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Sample bus stop database
const busStops = [
    {
        name: "Bus Stop A",
        route: "City Centre",
        lat: 1.5535,
        lng: 110.3593,
        arrival: ["8:15 AM", "9:00 AM"]
    },
    {
        name: "Bus Stop B",
        route: "University",
        lat: 1.5600,
        lng: 110.3650,
        arrival: ["8:25 AM", "9:10 AM"]
    },
    {
        name: "Bus Stop C",
        route: "Airport",
        lat: 1.5680,
        lng: 110.3700,
        arrival: ["8:40 AM", "9:25 AM"]
    }
];

// Add bus stop markers
busStops.forEach(stop => {

    const marker = L.marker([stop.lat, stop.lng])
        .addTo(map);

    marker.bindPopup(`
        <h3>${stop.name}</h3>
        <p>Route: ${stop.route}</p>
        <strong>Arrival Times:</strong>
        <ul>
            ${stop.arrival.map(time => `<li>${time}</li>`).join('')}
        </ul>
    `);
});

// Draw route lines
const routeCoordinates = busStops.map(stop => [
    stop.lat,
    stop.lng
]);

const routeLine = L.polyline(routeCoordinates, {
    color: 'blue',
    weight: 5
}).addTo(map);

// Fit map to all bus stops
map.fitBounds(routeLine.getBounds());
