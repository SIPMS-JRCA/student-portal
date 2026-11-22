// ======================================
// BUILDING GUIDE
// ======================================

// Get building from URL
const params = new URLSearchParams(window.location.search);
const building = params.get("building") || "main";

// ======================================
// PAGE HEADER
// ======================================

document.getElementById("guideTitle").textContent =
building === "main"
? "Main Building Evacuation Guide"
: "Annex Building Evacuation Guide";

document.getElementById("guideDescription").textContent =
"Select a floor to view its official evacuation map.";

// ======================================
// ELEMENTS
// ======================================

const floorSelect = document.getElementById("floorSelect");
const evacuationMap = document.getElementById("evacuationMap");
const mapLocation = document.getElementById("mapLocation");
const mapStatus = document.getElementById("mapStatus");

// ======================================
// FLOOR NAMES
// ======================================

const floorNames = {
    1: "Ground Floor",
    2: "2nd Floor",
    3: "3rd Floor",
    4: "4th Floor",
    5: "5th Floor",
    6: "6th Floor",
    7: "7th Floor"
};

// ======================================
// MAP PATHS
// ======================================

const maps = {

    main: {

        1: "images/maps/main/ground.png",
        2: "images/maps/main/2nd.png",
        3: "images/maps/main/3rd.png",
        4: "images/maps/main/4th.png",
        5: "images/maps/main/5th.png",
        6: "images/maps/main/6th.png",
        7: "images/maps/main/7th.png"

    },

    annex: {

        1: "images/maps/annex/ground.png",
        2: "images/maps/annex/2nd.png",
        3: "images/maps/annex/3rd.png"

    }

};

// ======================================
// LOAD MAP
// ======================================

function loadFloor(){

    const floor = floorSelect.value;

    const image =
        maps[building]?.[floor] ||
        "images/maps/placeholder.png";

    evacuationMap.src = image;

    mapLocation.textContent =
        `${building === "main"
        ? "Main Building"
        : "Annex Building"} • ${floorNames[floor]}`;

}

evacuationMap.onload = () => {

    mapStatus.textContent =
    "Official evacuation map loaded.";

};

evacuationMap.onerror = () => {

    evacuationMap.src =
    "images/maps/placeholder.png";

    mapStatus.textContent =
    "Map not uploaded yet.";

};

floorSelect.addEventListener("change", loadFloor);

loadFloor();

// ======================================
// SAFETY TIPS
// ======================================

const before = [

"Know the nearest emergency exit.",

"Locate the nearest fire extinguisher.",

"Familiarize yourself with evacuation routes.",

"Participate in emergency drills."

];

const during = [

"Remain calm.",

"Follow evacuation signs.",

"Do not push or run.",

"Use the nearest staircase.",

"Proceed immediately to the assembly area."

];

const after = [

"Stay at the assembly area.",

"Wait for official instructions.",

"Do not re-enter until authorities declare the building safe."

];

// ======================================
// POPULATE LIST
// ======================================

function populateList(id, items){

    const list = document.getElementById(id);

    list.innerHTML = "";

    items.forEach(item => {

        list.innerHTML += `

            <li>

                <i class="fa-solid fa-circle-check"></i>

                ${item}

            </li>

        `;

    });

}

populateList("beforeList", before);
populateList("duringList", during);
populateList("afterList", after);