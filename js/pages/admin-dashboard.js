
import { auth, db } from "../firebase.js";
import { protectAdminPage } from "../components/adminGuard.js";

import {
    collection,
    getDocs,
    query,
    where,
    orderBy,
    limit,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

// ======================================
// ELEMENTS
// ======================================

const greeting = document.getElementById("greeting");
const currentDate = document.getElementById("currentDate");
const recentActivity = document.getElementById("recentActivity");

const totalAnnouncements =
    document.getElementById("totalAnnouncements");

const activeAlerts =
    document.getElementById("activeAlerts");

const totalWeatherAdvisories =
    document.getElementById("totalWeatherAdvisories");

const totalDrills =
    document.getElementById("totalDrills");

const totalReports =
    document.getElementById("totalReports");

// ======================================
// INITIALIZATION
// ======================================

async function initializeDashboard() {
    const authorized = await protectAdminPage();

    if (!authorized) {
        return;
    }

    const user = auth.currentUser;

    if (!user) {
        return;
    }

    setCurrentDate();

    await loadAdminName(user.uid);

    await Promise.all([
        loadStatistics(),
        loadRecentActivity()
    ]);
}

// ======================================
// DATE
// ======================================

function setCurrentDate() {
    if (!currentDate) return;

    currentDate.textContent = new Date().toLocaleDateString(
        undefined,
        {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        }
    );
}

// ======================================
// ADMIN NAME
// ======================================

async function loadAdminName(uid) {
    if (!greeting) return;

    try {
        const userSnapshot = await getDoc(
            doc(db, "users", uid)
        );

        let name =
            auth.currentUser?.displayName || "Administrator";

        if (userSnapshot.exists()) {
            const data = userSnapshot.data();

            const fullName = [
                data.firstName,
                data.secondName,
                data.lastName
            ]
                .filter(
                    value =>
                        typeof value === "string" &&
                        value.trim() !== ""
                )
                .join(" ");

            name = fullName || data.username || name;
        }

        const hour = new Date().getHours();

        let greetingText = "Good Evening";

        if (hour < 12) {
            greetingText = "Good Morning";
        } else if (hour < 18) {
            greetingText = "Good Afternoon";
        }

        greeting.textContent = `${greetingText}, ${name}`;

    } catch (error) {
        console.error(
            "Unable to load administrator name:",
            error
        );

        greeting.textContent = "Welcome, Administrator";
    }
}

// ======================================
// COLLECTION COUNTS
// ======================================

async function getCollectionCount(collectionName) {
    try {
        const snapshot = await getDocs(
            collection(db, collectionName)
        );

        return snapshot.size;

    } catch (error) {
        console.error(
            `Unable to load ${collectionName}:`,
            error
        );

        return null;
    }
}

// ======================================
// ACTIVE EMERGENCY ALERTS
// ======================================

async function loadActiveAlertCount() {
    try {
        const snapshot = await getDocs(
            query(
                collection(db, "emergencyAlerts"),
                where("status", "==", "active")
            )
        );

        return snapshot.size;

    } catch (error) {
        console.error(
            "Unable to load emergency alerts:",
            error
        );

        return null;
    }
}

// ======================================
// DISPLAY STATISTICS
// ======================================

function displayCount(element, value) {
    if (!element) return;

    element.textContent =
        value === null ? "—" : value;
}

async function loadStatistics() {
    const [
        announcements,
        alerts,
        weather,
        drills,
        reports
    ] = await Promise.all([
        getCollectionCount("announcements"),
        loadActiveAlertCount(),
        getCollectionCount("weatherAdvisories"),
        getCollectionCount("drillSchedules"),
        getCollectionCount("incidentReports")
    ]);

    displayCount(totalAnnouncements, announcements);
    displayCount(activeAlerts, alerts);
    displayCount(totalWeatherAdvisories, weather);
    displayCount(totalDrills, drills);
    displayCount(totalReports, reports);
}

// ======================================
// RECENT ANNOUNCEMENTS
// ======================================

async function loadRecentActivity() {
    if (!recentActivity) return;

    try {
        const snapshot = await getDocs(
            query(
                collection(db, "announcements"),
                orderBy("createdAt", "desc"),
                limit(5)
            )
        );

        recentActivity.replaceChildren();

        if (snapshot.empty) {
            const emptyMessage = document.createElement("p");

            emptyMessage.className = "empty-message";
            emptyMessage.textContent =
                "There are no announcements yet.";

            recentActivity.appendChild(emptyMessage);
            return;
        }

        snapshot.forEach(documentSnapshot => {
            const item = documentSnapshot.data();

            const activityItem =
                document.createElement("div");

            activityItem.className = "activity-item";

            const icon = document.createElement("div");
            icon.className = "activity-icon";

            const iconElement = document.createElement("i");
            iconElement.className = "fa-solid fa-bullhorn";

            icon.appendChild(iconElement);

            const content = document.createElement("div");
            content.className = "activity-content";

            const title = document.createElement("h3");

            title.textContent =
                item.title || "Untitled Announcement";

            const message = document.createElement("p");
            message.textContent = item.message || "";

            const details = document.createElement("small");

            let dateText = "Date unavailable";

            if (
                item.createdAt &&
                typeof item.createdAt.toDate === "function"
            ) {
                dateText =
                    item.createdAt.toDate().toLocaleString();
            }

            const postedBy =
                item.postedBy || "Administrator";

            details.textContent =
                `Posted by ${postedBy} • ${dateText}`;

            content.appendChild(title);

            if (item.message) {
                content.appendChild(message);
            }

            content.appendChild(details);

            activityItem.appendChild(icon);
            activityItem.appendChild(content);

            recentActivity.appendChild(activityItem);
        });

    } catch (error) {
        console.error(
            "Unable to load recent announcements:",
            error
        );

        recentActivity.replaceChildren();

        const errorMessage = document.createElement("p");

        errorMessage.className = "empty-message";
        errorMessage.textContent =
            "Unable to load recent announcements.";

        recentActivity.appendChild(errorMessage);
    }
}

// ======================================
// START DASHBOARD
// ======================================

initializeDashboard().catch(error => {
    console.error(
        "Dashboard initialization failed:",
        error
    );
});
