
import { auth, db } from "../firebase.js";

import {
    protectAdminPage
} from "../components/adminGuard.js";

import {
    collection,
    getDocs,
    doc,
    writeBatch,
    serverTimestamp,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const applicationsContainer =
    document.getElementById("applicationsContainer");

// ======================================
// INITIALIZE
// ======================================

async function initializePage() {

    const authorized = await protectAdminPage();

    if (!authorized) return;

    await loadApplications();

}

initializePage();

// ======================================
// LOAD APPLICATIONS
// ======================================

async function loadApplications() {

    applicationsContainer.textContent =
        "Loading applications...";

    try {

        const applicationsQuery = query(
            collection(db, "adminApplications"),
            orderBy("submittedAt", "desc")
        );

        const snapshot = await getDocs(applicationsQuery);

        applicationsContainer.innerHTML = "";

        if (snapshot.empty) {

            applicationsContainer.textContent =
                "There are no administrator applications yet.";

            return;
        }

        snapshot.forEach((applicationDoc) => {

            const app = applicationDoc.data();

            const card = document.createElement("div");

            card.className = "card";

            const heading = document.createElement("h3");

            heading.textContent =
                app.fullName || "Unnamed Applicant";

            card.appendChild(heading);

            addText(card, "Email", app.schoolEmail);
            addText(card, "Firebase UID", app.uid);
            addText(card, "Status", app.status);

            if (app.submittedAt?.toDate) {

                addText(
                    card,
                    "Submitted",
                    app.submittedAt.toDate().toLocaleString()
                );

            }

            if (app.status === "pending") {

                const buttonContainer =
                    document.createElement("div");

                buttonContainer.style.display = "flex";
                buttonContainer.style.gap = "10px";
                buttonContainer.style.marginTop = "15px";

                const approveBtn =
                    document.createElement("button");

                approveBtn.textContent = "Accept";
                approveBtn.className = "approveBtn";

                const declineBtn =
                    document.createElement("button");

                declineBtn.textContent = "Decline";
                declineBtn.className = "rejectBtn";

                approveBtn.addEventListener(
                    "click",
                    async () => {

                        approveBtn.disabled = true;
                        declineBtn.disabled = true;

                        await approveApplication(
                            applicationDoc.id,
                            app
                        );

                    }
                );

                declineBtn.addEventListener(
                    "click",
                    async () => {

                        approveBtn.disabled = true;
                        declineBtn.disabled = true;

                        await declineApplication(
                            applicationDoc.id,
                            app
                        );

                    }
                );

                buttonContainer.appendChild(approveBtn);
                buttonContainer.appendChild(declineBtn);

                card.appendChild(buttonContainer);

            }

            applicationsContainer.appendChild(card);

        });

    } catch (error) {

        console.error(
            "Unable to load applications:",
            error
        );

        applicationsContainer.textContent =
            "Unable to load applications: " + error.message;

    }

}

// ======================================
// DISPLAY APPLICATION INFORMATION
// ======================================

function addText(card, label, value) {

    const paragraph = document.createElement("p");

    const strong = document.createElement("strong");

    strong.textContent = label + ": ";

    paragraph.appendChild(strong);

    paragraph.appendChild(
        document.createTextNode(value || "Not provided")
    );

    card.appendChild(paragraph);

}

// ======================================
// APPROVE APPLICATION
// ======================================

async function approveApplication(applicationId, app) {

    if (
        app.status !== "pending" ||
        !app.uid ||
        !app.schoolEmail
    ) {

        alert(
            "This application is incomplete or has already " +
            "been reviewed."
        );

        await loadApplications();
        return;

    }

    const confirmed = confirm(
        `Approve the application submitted by ${app.fullName}?`
    );

    if (!confirmed) {

        await loadApplications();
        return;

    }

    try {

        const currentAdmin = auth.currentUser;

        if (!currentAdmin) {
            throw new Error("Administrator session not found.");
        }

        const email = app.schoolEmail.trim();

        if (!email) {
            throw new Error("Applicant email is missing.");
        }

        const batch = writeBatch(db);

        const applicationRef = doc(
            db,
            "adminApplications",
            applicationId
        );

        const allowlistRef = doc(
            db,
            "adminAllowlist",
            app.uid
        );

        batch.update(applicationRef, {

            status: "approved",
            reviewedAt: serverTimestamp(),
            reviewedBy: currentAdmin.uid

        });

        batch.set(allowlistRef, {

            uid: app.uid,
            email: email,
            approvedAt: serverTimestamp(),
            sourceApplicationId: applicationId

        });

        await batch.commit();

        alert(
            "Application approved. Administrator access has been granted."
        );

    } catch (error) {

        console.error("Approval failed:", error);

        alert(
            "Unable to approve this application: " +
            error.message
        );

    }

    await loadApplications();

}

// ======================================
// DECLINE APPLICATION
// ======================================

async function declineApplication(applicationId, app) {

    if (app.status !== "pending") {

        alert("This application has already been reviewed.");

        await loadApplications();
        return;

    }

    const confirmed = confirm(
        `Decline the application submitted by ${app.fullName}?`
    );

    if (!confirmed) {

        await loadApplications();
        return;

    }

    try {

        const currentAdmin = auth.currentUser;

        if (!currentAdmin) {
            throw new Error("Administrator session not found.");
        }

        const applicationRef = doc(
            db,
            "adminApplications",
            applicationId
        );

        await writeBatch(db)
            .update(applicationRef, {

                status: "declined",
                reviewedAt: serverTimestamp(),
                reviewedBy: currentAdmin.uid

            })
            .commit();

        alert("Application declined.");

    } catch (error) {

        console.error("Decline failed:", error);

        alert(
            "Unable to decline this application: " +
            error.message
        );

    }

    await loadApplications();

}
