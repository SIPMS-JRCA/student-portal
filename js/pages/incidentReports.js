import { submitIncidentReport } from "../services/incidentReportService.js";

const form = document.getElementById("incidentForm");
const submitButton = document.getElementById("submitReport");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document
        .getElementById("studentName")
        .value.trim();

    const incidentType = document
        .getElementById("incidentType")
        .value;

    const location = document
        .getElementById("location")
        .value.trim();

    const description = document
        .getElementById("description")
        .value.trim();

    if (!username || !incidentType || !location || !description) {
        alert("Please complete all required fields.");
        return;
    }

    if (username.length > 100) {
        alert("Your name must not exceed 100 characters.");
        return;
    }

    submitButton.disabled = true;
    submitButton.innerHTML = "Submitting...";

    try {
        await submitIncidentReport({
            username,
            incidentType,
            location,
            description
        });

        alert("Your incident report has been submitted successfully.");

        form.reset();

    } catch (error) {
        console.error("Incident report submission failed:", error);

        alert(
            "Unable to submit your report. Please try again later."
        );

    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML =
            '<i class="fa-solid fa-paper-plane"></i> Submit Report';
    }
});