
import {
    getAnnouncements
} from "../services/announcementService.js";

import {
    getEmergencyAlerts
} from "../services/emergencyService.js";

import {
    getWeather
} from "../services/weatherService.js";

import {
    getDrills
} from "../services/drillService.js";

const announcementList =
    document.getElementById("announcementList");

const searchInput =
    document.getElementById("searchAnnouncement");

let updates = [];
let activeCategory = "all";

const categories = [
    { id: "all", label: "All Updates" },
    { id: "announcement", label: "Announcements" },
    { id: "emergency", label: "Emergency Alerts" },
    { id: "weather", label: "Weather Advisories" },
    { id: "drill", label: "Drill Schedules" }
];

// ===============================
// CREATE CATEGORY FILTERS
// ===============================

function createCategoryFilters() {
    const container = document.createElement("div");

    container.className = "update-filters";
    container.setAttribute("aria-label", "Filter updates");

    categories.forEach(category => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "update-filter";
        button.textContent = category.label;
        button.dataset.category = category.id;

        if (category.id === activeCategory) {
            button.classList.add("active");
            button.setAttribute("aria-pressed", "true");
        } else {
            button.setAttribute("aria-pressed", "false");
        }

        button.addEventListener("click", () => {
            activeCategory = category.id;

            container.querySelectorAll("button").forEach(item => {
                const isActive =
                    item.dataset.category === activeCategory;

                item.classList.toggle("active", isActive);
                item.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );
            });

            displayUpdates();
        });

        container.appendChild(button);
    });

    announcementList.before(container);
}

// ===============================
// DATE FORMATTING
// ===============================

function formatDate(value) {
    if (!value) return "Date unavailable";

    let date;

    if (typeof value.toDate === "function") {
        date = value.toDate();
    } else if (value instanceof Date) {
        date = value;
    } else {
        date = new Date(value);
    }

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleString();
}

// ===============================
// LOAD ALL UPDATES
// ===============================

async function loadUpdates() {
    announcementList.textContent = "Loading updates...";

    try {
        const [
            announcementData,
            emergencyData,
            weatherData,
            drillData
        ] = await Promise.all([
            getAnnouncements(),
            getEmergencyAlerts(),
            getWeather(),
            getDrills()
        ]);

        updates = [
            ...announcementData.map(item => ({
                ...item,
                category: "announcement",
                categoryLabel: "Announcement",
                dateValue: item.createdAt,
                priority: item.priority || "Normal"
            })),

            ...emergencyData.map(item => ({
                ...item,
                category: "emergency",
                categoryLabel: "Emergency Alert",
                dateValue: item.createdAt,
                priority: item.level || "Emergency"
            })),

            ...weatherData.map(item => ({
                ...item,
                category: "weather",
                categoryLabel: "Weather Advisory",
                dateValue: item.createdAt,
                priority: item.level || "Weather Update"
            })),

            ...drillData.map(item => ({
                ...item,
                category: "drill",
                categoryLabel: "Drill Schedule",
                dateValue: item.createdAt,
                priority: "Scheduled Drill"
            }))
        ];

        updates.sort((a, b) => {
            const dateA = getDateValue(a.dateValue);
            const dateB = getDateValue(b.dateValue);

            return dateB - dateA;
        });

        displayUpdates();

    } catch (error) {
        console.error("Unable to load updates:", error);

        announcementList.textContent =
            "Unable to load updates. Please refresh the page and try again.";
    }
}

function getDateValue(value) {
    if (!value) return 0;

    if (typeof value.toDate === "function") {
        return value.toDate().getTime();
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? 0
        : date.getTime();
}

// ===============================
// CREATE UPDATE CARD
// ===============================

function createUpdateCard(item) {
    const card = document.createElement("article");

    card.className =
        `announcement-card ${item.category}`;

    const top = document.createElement("div");
    top.className = "announcement-top";

    const badge = document.createElement("span");
    badge.className = "priority-badge";
    badge.textContent = item.priority;

    const date = document.createElement("span");
    date.className = "announcement-date";

    const dateIcon = document.createElement("i");
    dateIcon.className = "fa-solid fa-calendar-days";
    dateIcon.setAttribute("aria-hidden", "true");

    date.append(dateIcon, document.createTextNode(
        ` ${formatDate(item.dateValue)}`
    ));

    top.append(badge, date);

    const category = document.createElement("span");
    category.className = "update-category";
    category.textContent = item.categoryLabel;

    const heading = document.createElement("h2");
    heading.textContent = item.title || item.type || item.categoryLabel;

    const message = document.createElement("p");

    if (item.category === "drill") {
        const details = [
            item.message,
            item.location ? `Location: ${item.location}` : "",
            item.date ? `Date: ${item.date}` : "",
            item.time ? `Time: ${item.time}` : ""
        ].filter(Boolean);

        message.textContent = details.join("\n");
        message.style.whiteSpace = "pre-line";
    } else {
        message.textContent =
            item.message || "No additional details provided.";
    }

    const footer = document.createElement("div");
    footer.className = "announcement-footer";

    const author = document.createElement("div");

    const authorIcon = document.createElement("i");
    authorIcon.className = "fa-solid fa-user";
    authorIcon.setAttribute("aria-hidden", "true");

    const authorName = document.createElement("strong");
    authorName.textContent = item.postedBy || "SIPMS Administration";

    author.append(
        authorIcon,
        document.createTextNode(" Posted by "),
        authorName
    );

    const type = document.createElement("div");

    const typeIcon = document.createElement("i");
    typeIcon.className = "fa-solid fa-circle-info";
    typeIcon.setAttribute("aria-hidden", "true");

    type.append(
        typeIcon,
        document.createTextNode(` ${item.categoryLabel}`)
    );

    footer.append(author, type);

    card.append(
        top,
        category,
        heading,
        message,
        footer
    );

    return card;
}

// ===============================
// DISPLAY UPDATES
// ===============================

function displayUpdates() {
    const keyword = searchInput.value
        .trim()
        .toLowerCase();

    const filtered = updates.filter(item => {
        const matchesCategory =
            activeCategory === "all" ||
            item.category === activeCategory;

        const searchableText = [
            item.title,
            item.message,
            item.priority,
            item.categoryLabel,
            item.location,
            item.type
        ].filter(Boolean).join(" ").toLowerCase();

        return matchesCategory &&
            searchableText.includes(keyword);
    });

    announcementList.replaceChildren();

    if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-bullhorn";

        const heading = document.createElement("h2");
        heading.textContent = "No Updates Found";

        const description = document.createElement("p");
        description.textContent = keyword
            ? "Try another search term or category."
            : "New school announcements and safety updates will appear here.";

        empty.append(icon, heading, description);
        announcementList.appendChild(empty);

        return;
    }

    filtered.forEach(item => {
        announcementList.appendChild(
            createUpdateCard(item)
        );
    });
}

// ===============================
// SEARCH
// ===============================

searchInput.addEventListener("input", displayUpdates);

// ===============================
// INITIALIZE
// ===============================

createCategoryFilters();
loadUpdates();
