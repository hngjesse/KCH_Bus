
// KCH_Bus Interactive Map

// Display Kuching, Sarawak
const map = L.map('map').setView([1.5535, 110.3593], 12);

// Load OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);
