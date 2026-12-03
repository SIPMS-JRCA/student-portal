
import { auth } from "../firebase.js";

import { protectAdminPage } from "../components/adminGuard.js";

import {
    addAnnouncement,
    getAnnouncements,
    updateAnnouncement,
    deleteAnnouncement
} from "../services/announcementService.js";

import {
    createEmergencyAlert,
    getEmergencyAlerts,
    updateEmergencyAlert,
    deleteEmergencyAlert
} from "../services/emergencyService.js";

import {
    createWeather,
    getWeather,
    updateWeather,
    deleteWeather
} from "../services/weatherService.js";

import {
    createDrill,
    getDrills,
    updateDrill,
    deleteDrill
} from "../services/drillService.js";

import {
    createNotification,
    deleteNotification
} from "../services/notificationService.js";

// ======================================
// State
// ======================================

const editing = {
    announcement: null,
    emergency: null,
    weather: null,
    drill: null
};

let announcements = [];
let alerts = [];
let advisories = [];
let drills = [];

// ======================================
// Helpers
// ======================================

function getElement(id) {
    return document.getElementById(id);
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function formatDate(timestamp) {
    if (!timestamp?.toDate) {
        return "Date unavailable";
    }

    return timestamp.toDate().toLocaleString();
}

function showError(error) {
    console.error(error);

    alert(error.message || "Something went wrong.");
}

function setLoading(button, loading, originalText) {
    button.disabled = loading;

    button.innerHTML = loading
        ? '<i class="fa-solid fa-spinner fa-spin"></i> Please wait...'
        : originalText;
}

function addActionButtons(container, id, type) {
    const actions = createElement("div", "management-actions");

    const editButton = createElement(
        "button",
        "edit-button",
        "Edit"
    );

    const deleteButton = createElement(
        "button",
        "delete-button",
        "Delete"
    );

    editButton.type = "button";
    deleteButton.type = "button";

    editButton.dataset.id = id;
    deleteButton.dataset.id = id;

    editButton.innerHTML =
        '<i class="fa-solid fa-pen"></i> Edit';

    deleteButton.innerHTML =
        '<i class="fa-solid fa-trash"></i> Delete';

    editButton.addEventListener("click", () => {
        editRecord(type, id);
    });

    deleteButton.addEventListener("click", () => {
        removeRecord(type, id);
    });

    actions.append(editButton, deleteButton);
    container.appendChild(actions);
}

function renderEmpty(container, message) {
    container.replaceChildren();

    const empty = createElement(
        "div",
        "management-empty",
        message
    );

    container.appendChild(empty);
}

function createRecordCard(title, message, level, date, id, type) {
    const card = createElement("article", "record-card");

    const header = createElement("div", "record-header");

    const heading = createElement("h4", "", title);

    const badge = createElement(
        "span",
        `record-badge ${getBadgeClass(level)}`,
        level
    );

    header.append(heading, badge);

    const description = createElement(
        "p",
        "record-message",
        message
    );

    const dateText = createElement(
        "small",
        "record-date",
        date
    );

    card.append(header, description, dateText);

    addActionButtons(card, id, type);

    return card;
}

function getBadgeClass(level) {
    const classes = {
        General: "badge-general",
        Important: "badge-important",
        Emergency: "badge-emergency",
        Warning: "badge-warning",
        Advisory: "badge-advisory",
        Information: "badge-information",
        "Heavy Rain": "badge-warning",
        Typhoon: "badge-emergency",
        Flood: "badge-emergency",
        "Extreme Heat": "badge-warning"
    };

    return classes[level] || "badge-general";
}

// ======================================
// Section Navigation
// ======================================

function initializeTabs() {
    const tabs = document.querySelectorAll(".management-tab");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const selected = tab.dataset.section;

            tabs.forEach(item => {
                item.classList.toggle("active", item === tab);
            });

            document.querySelectorAll(".management-section")
                .forEach(section => {
                    section.hidden =
                        section.id !== `section-${selected}`;
                });
        });
    });
}

// ======================================
// Announcement Rendering
// ======================================

function renderAnnouncements() {
    const container = getElement("recentAnnouncements");

    if (!announcements.length) {
        renderEmpty(container, "No announcements have been published.");
        return;
    }

    container.replaceChildren();

    announcements.forEach(item => {
        const card = createRecordCard(
            item.title,
            item.message,
            item.priority,
            formatDate(item.createdAt),
            item.id,
            "announcement"
        );

        const author = createElement(
            "small",
            "record-author",
            `Posted by ${item.postedBy || "Administrator"}`
        );

        card.appendChild(author);
        container.appendChild(card);
    });
}

// ======================================
// Emergency Rendering
// ======================================

function renderAlerts() {
    const container = getElement("alertList");

    if (!alerts.length) {
        renderEmpty(container, "No emergency alerts have been published.");
        return;
    }

    container.replaceChildren();

    alerts.forEach(item => {
        const card = createRecordCard(
            item.title,
            item.message,
            item.level,
            formatDate(item.createdAt),
            item.id,
            "emergency"
        );

        container.appendChild(card);
    });
}

// ======================================
// Weather Rendering
// ======================================

function renderWeather() {
    const container = getElement("weatherList");

    if (!advisories.length) {
        renderEmpty(container, "No weather advisories have been published.");
        return;
    }

    container.replaceChildren();

    advisories.forEach(item => {
        const card = createRecordCard(
            item.title,
            item.message,
            item.level,
            formatDate(item.createdAt),
            item.id,
            "weather"
        );

        container.appendChild(card);
    });
}

// ======================================
// Drill Rendering
// ======================================

function renderDrills() {
    const container = getElement("drillList");

    if (!drills.length) {
        renderEmpty(container, "No drill schedules have been created.");
        return;
    }

    container.replaceChildren();

    drills.forEach(item => {
        const card = createElement("article", "record-card");

        const header = createElement("div", "record-header");

        const heading = createElement(
            "h4",
            "",
            item.title
        );

        const badge = createElement(
            "span",
            "record-badge badge-general",
            item.type
        );

        header.append(heading, badge);

        const details = createElement("div", "drill-details");

        details.append(
            createElement("p", "", `Location: ${item.location}`),
            createElement("p", "", `Date: ${item.date}`),
            createElement("p", "", `Time: ${item.time}`)
        );

        card.append(header, details);

        addActionButtons(card, item.id, "drill");

        container.appendChild(card);
    });
}

// ======================================
// Load All Records
// ======================================

async function loadAllRecords() {
    const results = await Promise.all([
        getAnnouncements(),
        getEmergencyAlerts(),
        getWeather(),
        getDrills()
    ]);

    announcements = results[0];
    alerts = results[1];
    advisories = results[2];
    drills = results[3];

    renderAnnouncements();
    renderAlerts();
    renderWeather();
    renderDrills();
}

// ======================================
// Reset Forms
// ======================================

function resetAnnouncementForm() {
    getElement("announcementForm").reset();
    editing.announcement = null;

    getElement("announcementFormHeading").textContent =
        "Create Announcement";

    getElement("postBtn").innerHTML =
        '<i class="fa-solid fa-paper-plane"></i> Post Announcement';

    getElement("cancelAnnouncementEdit").hidden = true;
}

function resetEmergencyForm() {
    getElement("emergencyForm").reset();
    editing.emergency = null;

    getElement("emergencyFormHeading").textContent =
        "Create Emergency Alert";

    getElement("sendAlertBtn").innerHTML =
        '<i class="fa-solid fa-bell"></i> Publish Alert';

    getElement("cancelEmergencyEdit").hidden = true;
}

function resetWeatherForm() {
    getElement("weatherForm").reset();
    editing.weather = null;

    getElement("weatherFormHeading").textContent =
        "Create Weather Advisory";

    getElement("postWeatherBtn").innerHTML =
        '<i class="fa-solid fa-cloud-arrow-up"></i> Publish Advisory';

    getElement("cancelWeatherEdit").hidden = true;
}

function resetDrillForm() {
    getElement("drillForm").reset();
    editing.drill = null;

    getElement("drillFormHeading").textContent =
        "Create Drill Schedule";

    getElement("postDrillBtn").innerHTML =
        '<i class="fa-solid fa-calendar-check"></i> Create Schedule';

    getElement("cancelDrillEdit").hidden = true;
}

// ======================================
// Edit Records
// ======================================

function editRecord(type, id) {
    const collections = {
        announcement: announcements,
        emergency: alerts,
        weather: advisories,
        drill: drills
    };

    const item = collections[type].find(record => record.id === id);

    if (!item) return;

    editing[type] = id;

    if (type === "announcement") {
        getElement("title").value = item.title;
        getElement("message").value = item.message;
        getElement("priority").value = item.priority;

        getElement("announcementFormHeading").textContent =
            "Edit Announcement";

        getElement("postBtn").innerHTML =
            '<i class="fa-solid fa-floppy-disk"></i> Update Announcement';

        getElement("cancelAnnouncementEdit").hidden = false;

        showSection("announcements", "announcementForm");

    } else if (type === "emergency") {
        getElement("alertTitle").value = item.title;
        getElement("alertMessage").value = item.message;
        getElement("alertLevel").value = item.level;

        getElement("emergencyFormHeading").textContent =
            "Edit Emergency Alert";

        getElement("sendAlertBtn").innerHTML =
            '<i class="fa-solid fa-floppy-disk"></i> Update Alert';

        getElement("cancelEmergencyEdit").hidden = false;

        showSection("emergency", "emergencyForm");

    } else if (type === "weather") {
        getElement("weatherTitle").value = item.title;
        getElement("weatherMessage").value = item.message;
        getElement("weatherLevel").value = item.level;

        getElement("weatherFormHeading").textContent =
            "Edit Weather Advisory";

        getElement("postWeatherBtn").innerHTML =
            '<i class="fa-solid fa-floppy-disk"></i> Update Advisory';

        getElement("cancelWeatherEdit").hidden = false;

        showSection("weather", "weatherForm");

    } else if (type === "drill") {
        getElement("drillTitle").value = item.title;
        getElement("drillType").value = item.type;
        getElement("drillLocation").value = item.location;
        getElement("drillDate").value = item.date;
        getElement("drillTime").value = item.time;

        getElement("drillFormHeading").textContent =
            "Edit Drill Schedule";

        getElement("postDrillBtn").innerHTML =
            '<i class="fa-solid fa-floppy-disk"></i> Update Schedule';

        getElement("cancelDrillEdit").hidden = false;

        showSection("drills", "drillForm");
    }
}

function showSection(sectionName, formId) {
    document.querySelectorAll(".management-tab")
        .forEach(tab => {
            tab.classList.toggle(
                "active",
                tab.dataset.section === sectionName
            );
        });

    document.querySelectorAll(".management-section")
        .forEach(section => {
            section.hidden =
                section.id !== `section-${sectionName}`;
        });

    getElement(formId).scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// ======================================
// Delete Records
// ======================================

async function removeRecord(type, id) {
    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    try {
        if (type === "announcement") {
            await deleteAnnouncement(id);

        } else if (type === "emergency") {
            await deleteEmergencyAlert(id);
            await deleteNotification(id, "emergency");

        } else if (type === "weather") {
            await deleteWeather(id);

        } else if (type === "drill") {
            await deleteDrill(id);
        }

        await loadAllRecords();

    } catch (error) {
        showError(error);
    }
}

// ======================================
// Announcement Form
// ======================================

function initializeAnnouncementForm() {
    const form = getElement("announcementForm");
    const button = getElement("postBtn");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const title = getElement("title").value.trim();
        const message = getElement("message").value.trim();
        const priority = getElement("priority").value;

        if (!title || !message) {
            alert("Please complete all fields.");
            return;
        }

        const originalText = editing.announcement
            ? "Update Announcement"
            : "Post Announcement";

        setLoading(button, true, originalText);

        try {
            if (editing.announcement) {
                await updateAnnouncement(editing.announcement, {
                    title,
                    message,
                    priority
                });
            } else {
                await addAnnouncement({
                    title,
                    message,
                    priority,
                    postedBy: auth.currentUser?.email || "Administrator"
                });
            }

            resetAnnouncementForm();
            await loadAllRecords();

        } catch (error) {
            showError(error);
        } finally {
            button.disabled = false;
            button.innerHTML = editing.announcement
                ? "Update Announcement"
                : '<i class="fa-solid fa-paper-plane"></i> Post Announcement';
        }
    });

    getElement("cancelAnnouncementEdit")
        .addEventListener("click", resetAnnouncementForm);
}

// ======================================
// Emergency Form
// ======================================

function initializeEmergencyForm() {
    const form = getElement("emergencyForm");
    const button = getElement("sendAlertBtn");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const title = getElement("alertTitle").value.trim();
        const message = getElement("alertMessage").value.trim();
        const level = getElement("alertLevel").value;

        if (!title || !message) {
            alert("Please complete all fields.");
            return;
        }

        const isEditing = Boolean(editing.emergency);

        setLoading(button, true, "Publish Alert");

        try {
            if (isEditing) {
                await updateEmergencyAlert(editing.emergency, {
                    title,
                    message,
                    level
                });
            } else {
                const alertId = await createEmergencyAlert({
                    title,
                    message,
                    level
                });

                await createNotification({
                    type: "emergency",
                    sourceId: alertId,
                    title,
                    message,
                    priority: level
                });
            }

            resetEmergencyForm();
            await loadAllRecords();

        } catch (error) {
            showError(error);
        } finally {
            button.disabled = false;
            button.innerHTML =
                '<i class="fa-solid fa-bell"></i> Publish Alert';
        }
    });

    getElement("cancelEmergencyEdit")
        .addEventListener("click", resetEmergencyForm);
}

// ======================================
// Weather Form
// ======================================

function initializeWeatherForm() {
    const form = getElement("weatherForm");
    const button = getElement("postWeatherBtn");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const title = getElement("weatherTitle").value.trim();

        const message = getElement("weatherMessage")
            .value.replace(/\n{2,}/g, "\n")
            .trim();

        const level = getElement("weatherLevel").value;

        if (!title || !message) {
            alert("Please complete all fields.");
            return;
        }

        setLoading(button, true, "Publish Advisory");

        try {
            if (editing.weather) {
                await updateWeather(editing.weather, {
                    title,
                    message,
                    level
                });
            } else {
                await createWeather({
                    title,
                    message,
                    level
                });
            }

            resetWeatherForm();
            await loadAllRecords();

        } catch (error) {
            showError(error);
        } finally {
            button.disabled = false;
            button.innerHTML =
                '<i class="fa-solid fa-cloud-arrow-up"></i> Publish Advisory';
        }
    });

    getElement("cancelWeatherEdit")
        .addEventListener("click", resetWeatherForm);
}

// ======================================
// Drill Form
// ======================================

function initializeDrillForm() {
    const form = getElement("drillForm");
    const button = getElement("postDrillBtn");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const title = getElement("drillTitle").value.trim();
        const type = getElement("drillType").value;
        const location = getElement("drillLocation").value.trim();
        const date = getElement("drillDate").value;
        const time = getElement("drillTime").value;

        if (!title || !location || !date || !time) {
            alert("Please complete all fields.");
            return;
        }

        setLoading(button, true, "Create Schedule");

        try {
            const data = {
                title,
                type,
                location,
                date,
                time
            };

            if (editing.drill) {
                await updateDrill(editing.drill, data);
            } else {
                await createDrill(data);
            }

            resetDrillForm();
            await loadAllRecords();

        } catch (error) {
            showError(error);
        } finally {
            button.disabled = false;
            button.innerHTML =
                '<i class="fa-solid fa-calendar-check"></i> Create Schedule';
        }
    });

    getElement("cancelDrillEdit")
        .addEventListener("click", resetDrillForm);
}

// ======================================
// Initialize
// ======================================

async function initializePage() {
    try {
        const authorized = await protectAdminPage();

        if (!authorized) return;

        initializeTabs();

        initializeAnnouncementForm();
        initializeEmergencyForm();
        initializeWeatherForm();
        initializeDrillForm();

        await loadAllRecords();

    } catch (error) {
        showError(error);
    }
}

initializePage();
