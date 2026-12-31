
/* ========================================
   1. BUS SERVICE INFORMATION
======================================== */

const busServices = [

    {
        name: "Pink Bus",

        description:
            "Explore Pink Bus routes, checkpoints and departure times.",

        status: "available",

        link: "./pink_bus/index.html"

    },

    {
        name: "Other Bus Services",

        description:
            "More bus services will be added as route and timetable data becomes available.",

        status: "coming-soon",

        link: null

    }

];


/* ========================================
   2. GET HTML ELEMENTS
======================================== */

const servicesGrid = document.getElementById("servicesGrid");

const serviceCount = document.getElementById("serviceCount");


/* ========================================
   3. DISPLAY BUS SERVICES
======================================== */

function displayBusServices() {

    // Clear existing content
    servicesGrid.innerHTML = "";

    // Count available services
    const availableCount = busServices.filter(
        service => service.status === "available"
    ).length;

    serviceCount.textContent =
        `${availableCount} service available`;


    // Generate each service card
    busServices.forEach(service => {

        const card = document.createElement(
            service.link ? "a" : "div"
        );

        card.classList.add("bus-card");


        // Available service
        if (service.status === "available") {

            card.classList.add("available");

            card.href = service.link;

            card.innerHTML = `

                <span class="status-label status-available">
                    Available
                </span>

                <h3>${service.name}</h3>

                <p>${service.description}</p>

                <span class="card-action">
                    View Service →
                </span>

            `;

        }


        // Service not yet available
        else {

            card.classList.add("coming-soon");

            card.innerHTML = `

                <span class="status-label status-coming-soon">
                    Coming Soon
                </span>

                <h3>${service.name}</h3>

                <p>${service.description}</p>

                <span class="card-action">
                    Under Development
                </span>

            `;

        }


        // Add card to the webpage
        servicesGrid.appendChild(card);

    });

}


/* ========================================
   4. INITIALISE HOMEPAGE
======================================== */

displayBusServices();


/* ========================================
   5. KCH_Bus Interactive Map
======================================== */

// Create a map object
const kuching_map = L.map('map');

// Set its initial position and zoom
kuching_map.setView([1.5535, 110.3593], 12);

// Load OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(kuching_map);
