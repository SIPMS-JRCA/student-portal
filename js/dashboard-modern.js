
import { auth, db } from "./firebase.js";

import {
    collection,
    query,
    orderBy,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

// ======================================
// DASHBOARD SUMMARY ELEMENTS
// ======================================

const summaryAnnouncements = document.getElementById("summaryAnnouncements");
const summaryEmergencies = document.getElementById("summaryEmergencies");
const summaryWeather = document.getElementById("summaryWeather");
const summaryDrills = document.getElementById("summaryDrills");

function updateCounter(element, value) {
    if (element) {
        element.textContent = value;
    }
}

// ======================================
// MOBILE SIDEBAR
// ======================================

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("active");
    });

    document.addEventListener("click", (event) => {
        if (
            window.innerWidth <= 768 &&
            sidebar.classList.contains("active") &&
            !sidebar.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            sidebar.classList.remove("active");
        }
    });
}

// ======================================
// DATE FORMATTER
// ======================================

function formatDate(timestamp) {
    if (!timestamp) return "";

    const date = typeof timestamp.toDate === "function"
        ? timestamp.toDate()
        : new Date(timestamp);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString();
}

// ======================================
// DASHBOARD SECTION CREATOR
// ======================================

function createDashboardSection(className, title, description, listId) {
    let section = document.querySelector(`.${className}`);

    if (section) return section;

    section = document.createElement("section");
    section.className = className;

    const heading = document.createElement("div");
    heading.className = "section-heading";

    const headingTitle = document.createElement("h2");
    headingTitle.textContent = title;

    const headingDescription = document.createElement("p");
    headingDescription.textContent = description;

    heading.append(headingTitle, headingDescription);

    const list = document.createElement("div");
    list.id = listId;

    section.append(heading, list);

    const firstSection = document.querySelector(".section-heading");

    if (firstSection && firstSection.parentElement) {
        firstSection.parentElement.insertBefore(section, firstSection);
    } else {
        document.querySelector("main")?.appendChild(section);
    }

    return section;
}

// ======================================
// ANNOUNCEMENTS
// ======================================

createDashboardSection(
    "dashboard-announcements-section",
    "Latest Announcements",
    "Stay updated with the latest school announcements.",
    "dashboardAnnouncementList"
);

const announcementList = document.getElementById("dashboardAnnouncementList");

function renderAnnouncements(snapshot) {
    announcementList.replaceChildren();

    updateCounter(summaryAnnouncements, snapshot.size);

    if (snapshot.empty) {
        const empty = document.createElement("p");
        empty.textContent = "There are no announcements at the moment.";
        announcementList.appendChild(empty);
        return;
    }

    snapshot.forEach((documentSnapshot) => {
        const item = documentSnapshot.data();

        const card = document.createElement("article");
        card.className = "announcement-card";

        const title = document.createElement("h3");
        title.textContent = item.title || "Announcement";

        const message = document.createElement("p");
        message.textContent = item.message || "";

        const priority = document.createElement("span");
        priority.className = "announcement-priority";
        priority.textContent = item.priority || "Normal";

        const date = document.createElement("small");
        date.textContent = formatDate(item.createdAt);

        card.append(title, priority, message, date);
        announcementList.appendChild(card);
    });
}

onSnapshot(
    query(collection(db, "announcements"), orderBy("createdAt", "desc")),
    renderAnnouncements,
    (error) => {
        console.error("Announcements error:", error);
        updateCounter(summaryAnnouncements, "—");
        announcementList.textContent = "Unable to load announcements.";
    }
);

// ======================================
// EMERGENCY ALERTS
// ======================================

createDashboardSection(
    "dashboard-emergency-section",
    "Emergency Alerts",
    "Important emergency updates and warnings.",
    "dashboardEmergencyList"
);

const emergencyList = document.getElementById("dashboardEmergencyList");

function renderEmergencyAlerts(snapshot) {
    emergencyList.replaceChildren();

    updateCounter(summaryEmergencies, snapshot.size);

    if (snapshot.empty) {
        const empty = document.createElement("p");
        empty.textContent = "There are no active emergency alerts.";
        emergencyList.appendChild(empty);
        return;
    }

    snapshot.forEach((documentSnapshot) => {
        const item = documentSnapshot.data();

        const card = document.createElement("article");
        card.className = "emergency-alert-card";

        const title = document.createElement("h3");
        title.textContent = item.title || "Emergency Alert";

        const message = document.createElement("p");
        message.textContent = item.message || "";

        const level = document.createElement("span");
        level.className = "emergency-level";
        level.textContent = item.level || "Advisory";

        const date = document.createElement("small");
        date.textContent = formatDate(item.createdAt);

        card.append(title, level, message, date);
        emergencyList.appendChild(card);
    });
}

onSnapshot(
    query(collection(db, "emergencyAlerts"), orderBy("createdAt", "desc")),
    renderEmergencyAlerts,
    (error) => {
        console.error("Emergency alerts error:", error);
        updateCounter(summaryEmergencies, "—");
        emergencyList.textContent = "Unable to load emergency alerts.";
    }
);

// ======================================
// WEATHER ADVISORIES
// ======================================

createDashboardSection(
    "dashboard-weather-section",
    "Weather Advisories",
    "Stay informed about weather conditions and related school advisories.",
    "dashboardWeatherList"
);

const weatherList = document.getElementById("dashboardWeatherList");

function renderWeatherAdvisories(snapshot) {
    weatherList.replaceChildren();

    updateCounter(summaryWeather, snapshot.size);

    if (snapshot.empty) {
        const empty = document.createElement("p");
        empty.textContent = "There are no weather advisories at the moment.";
        weatherList.appendChild(empty);
        return;
    }

    snapshot.forEach((documentSnapshot) => {
        const item = documentSnapshot.data();

        const card = document.createElement("article");
        card.className = "weather-card";

        const header = document.createElement("div");
        header.className = "weather-header";

        const title = document.createElement("h3");
        title.className = "weather-title";
        title.textContent = item.title || "Weather Advisory";

        const level = document.createElement("span");
        level.className = "weather-level";

        const levelClasses = {
            "Information": "level-information",
            "Heavy Rain": "level-rain",
            "Typhoon": "level-typhoon",
            "Flood": "level-flood",
            "Extreme Heat": "level-heat"
        };

        level.classList.add(
            levelClasses[item.level] || "level-information"
        );

        level.textContent = item.level || "Information";

        header.append(title, level);

        const message = document.createElement("p");
        message.className = "weather-message";
        message.textContent = item.message || "";

        const footer = document.createElement("div");
        footer.className = "weather-footer";

        const date = document.createElement("small");
        date.className = "weather-date";
        date.textContent = formatDate(item.createdAt);

        footer.appendChild(date);

        card.append(header, message, footer);
        weatherList.appendChild(card);
    });
}

onSnapshot(
    query(collection(db, "weatherAdvisories"), orderBy("createdAt", "desc")),
    renderWeatherAdvisories,
    (error) => {
        console.error("Weather advisories error:", error);
        updateCounter(summaryWeather, "—");
        weatherList.textContent = "Unable to load weather advisories.";
    }
);

// ======================================
// DRILL SCHEDULES
// ======================================

createDashboardSection(
    "dashboard-past-drills-section",
    "Past Drill Schedules",
    "Previously scheduled school safety drills.",
    "dashboardPastDrillList"
);

createDashboardSection(
    "dashboard-drills-section",
    "Upcoming Drill Schedules",
    "Stay informed about future school safety drills.",
    "dashboardDrillList"
);

const drillList = document.getElementById("dashboardDrillList");
const pastDrillList = document.getElementById("dashboardPastDrillList");

function getLocalDateString() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function createDrillCard(drill, isPast = false) {
    const card = document.createElement("article");

    card.className = isPast
        ? "drill-card past-drill-card"
        : "drill-card";

    const header = document.createElement("div");
    header.className = "drill-header";

    const title = document.createElement("h3");
    title.className = "drill-title";
    title.textContent = drill.title || "Safety Drill";

    const type = document.createElement("span");
    type.className = "drill-type";
    type.textContent = drill.type || "Safety Drill";

    header.append(title, type);

    const info = document.createElement("div");
    info.className = "drill-info";

    const location = document.createElement("p");
    location.textContent = `Location: ${drill.location || "Not specified"}`;

    const date = document.createElement("p");
    date.textContent = `Date: ${drill.date || "Not specified"}`;

    const time = document.createElement("p");
    time.textContent = `Time: ${drill.time || "Not specified"}`;

    info.append(location, date, time);
    card.append(header, info);

    return card;
}

function renderDrillSchedules(snapshot) {
    drillList.replaceChildren();
    pastDrillList.replaceChildren();

    const today = getLocalDateString();

    const upcomingDrills = [];
    const pastDrills = [];

    snapshot.forEach((documentSnapshot) => {
        const drill = documentSnapshot.data();

        if (drill.date && drill.date < today) {
            pastDrills.push(drill);
        } else {
            upcomingDrills.push(drill);
        }
    });

    // Update the upcoming drill counter.
    updateCounter(summaryDrills, upcomingDrills.length);

    upcomingDrills.sort((a, b) =>
        (a.date || "").localeCompare(b.date || "")
    );

    pastDrills.sort((a, b) =>
        (b.date || "").localeCompare(a.date || "")
    );

    if (upcomingDrills.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "There are no upcoming safety drills scheduled.";
        drillList.appendChild(empty);
    } else {
        upcomingDrills.forEach((drill) => {
            drillList.appendChild(createDrillCard(drill));
        });
    }

    if (pastDrills.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "There are no past drill schedules.";
        pastDrillList.appendChild(empty);
    } else {
        pastDrills.forEach((drill) => {
            pastDrillList.appendChild(createDrillCard(drill, true));
        });
    }
}

onSnapshot(
    query(collection(db, "drillSchedules"), orderBy("date", "asc")),
    renderDrillSchedules,
    (error) => {
        console.error("Drill schedules error:", error);

        updateCounter(summaryDrills, "—");

        drillList.textContent = "Unable to load upcoming drill schedules.";
        pastDrillList.textContent = "Unable to load past drill schedules.";
    }
);
