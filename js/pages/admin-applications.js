import { auth, db } from "../firebase.js";
import { protectAdminPage } from "../components/adminGuard.js";

import {
    collection,
    getDocs,
    doc,
    writeBatch,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

protectAdminPage();

const applicationsContainer =
    document.getElementById("applicationsContainer");

loadApplications();

async function loadApplications() {
    applicationsContainer.textContent = "Loading applications...";

    try {
        const snapshot = await getDocs(
            collection(db, "adminApplications")
        );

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

            function addText(label, value) {
                const paragraph = document.createElement("p");
                const strong = document.createElement("strong");

                strong.textContent = label + ": ";
                paragraph.appendChild(strong);
                paragraph.appendChild(
                    document.createTextNode(value || "Not provided")
                );

                card.appendChild(paragraph);
            }

            const heading = document.createElement("h3");
            heading.textContent = app.fullName || "Unnamed Applicant";
            card.appendChild(heading);

            addText("Email", app.applicantEmail || app.schoolEmail);
            addText("Employee ID", app.employeeId);
            addText("Department", app.department);
            addText("Position", app.position);
            addText("Reason", app.reason);
            addText("Status", app.status);

            if (app.submittedAt?.toDate) {
                addText(
                    "Submitted",
                    app.submittedAt.toDate().toLocaleString()
                );
            }

            if (app.status === "pending") {
                const approveBtn = document.createElement("button");
                approveBtn.textContent = "Accept";
                approveBtn.className = "approveBtn";

                approveBtn.addEventListener("click", () => {
                    approveApplication(applicationDoc.id, app);
                });

                const declineBtn = document.createElement("button");
                declineBtn.textContent = "Decline";
                declineBtn.className = "rejectBtn";

                declineBtn.addEventListener("click", () => {
                    declineApplication(applicationDoc.id);
                });

                card.appendChild(approveBtn);
                card.appendChild(declineBtn);
            }

            applicationsContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Unable to load applications:", error);
        applicationsContainer.textContent =
            "Unable to load administrator applications.";
    }
}

async function approveApplication(applicationId, app) {
    const confirmed = confirm(
        `Approve administrator access for ${app.fullName}?`
    );

    if (!confirmed) return;

    if (!app.userId || !app.applicantEmail) {
        alert("This application is missing its account information.");
        return;
    }

    try {
        const batch = writeBatch(db);

        const applicationRef = doc(
            db,
            "adminApplications",
            applicationId
        );

        const allowlistRef = doc(
            db,
            "adminAllowlist",
            app.userId
        );

        batch.set(allowlistRef, {
            uid: app.userId,
            email: app.applicantEmail.toLowerCase(),
            approvedAt: serverTimestamp(),
            approvedBy: auth.currentUser.uid
        });

        batch.update(applicationRef, {
            status: "approved",
            reviewedAt: serverTimestamp(),
            reviewedBy: auth.currentUser.uid
        });

        await batch.commit();

        alert("Administrator application approved.");
        loadApplications();

    } catch (error) {
        console.error("Approval failed:", error);
        alert("Unable to approve this application: " + error.message);
    }
}

async function declineApplication(applicationId) {
    const confirmed = confirm(
        "Are you sure you want to decline this application?"
    );

    if (!confirmed) return;

    try {
        const batch = writeBatch(db);

        batch.update(
            doc(db, "adminApplications", applicationId),
            {
                status: "declined",
                reviewedAt: serverTimestamp(),
                reviewedBy: auth.currentUser.uid
            }
        );

        await batch.commit();

        alert("Application declined.");
        loadApplications();

    } catch (error) {
        console.error("Decline failed:", error);
        alert("Unable to decline this application: " + error.message);
    }
}