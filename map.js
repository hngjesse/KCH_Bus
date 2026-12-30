
// KCH_Bus Interactive Map

// Create a map object
const kuching_map = L.map('map');

// Set its initial position and zoom
kuching_map.setView([1.5535, 110.3593], 12);

// Load OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(kuching_map);
