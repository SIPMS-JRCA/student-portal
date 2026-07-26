import { getEmergencyAlerts } from "../services/emergencyService.js";

const banner = document.getElementById("emergencyBanner");
const title = document.getElementById("emergencyTitle");
const message = document.getElementById("emergencyMessage");
const badge = document.getElementById("emergencyBadge");

async function loadEmergencyStatus() {

    const alerts = await getEmergencyAlerts();

    if (alerts.length === 0) {

        banner.className = "emergency-status safe";

        title.textContent = "🟢 No Active Emergency";

        message.textContent =
            "The campus is operating normally. No emergency alerts have been issued.";

        badge.textContent = "SAFE";

        return;

    }

    const latest = alerts[0];

    if (latest.level === "Emergency") {

        banner.className = "emergency-status danger";

    }

    else if (latest.level === "Warning") {

        banner.className = "emergency-status warning";

    }

    else {

        banner.className = "emergency-status advisory";

    }

    title.textContent = latest.title;

    message.textContent = latest.message;

    badge.textContent = latest.level.toUpperCase();

}

loadEmergencyStatus();