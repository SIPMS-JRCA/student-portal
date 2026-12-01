import { auth, db } from "../firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const submitBtn = document.getElementById("submitApplication");

const fullName = document.getElementById("fullName");
const schoolEmail = document.getElementById("schoolEmail");
const position = document.getElementById("position");
const reason = document.getElementById("reason");

const applicationStatus =
    document.getElementById("applicationStatus");

let currentUser = null;

fullName.readOnly = true;
schoolEmail.readOnly = true;

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    currentUser = user;

    const isGoogleUser = user.providerData.some(
        provider => provider.providerId === "google.com"
    );

    if (!isGoogleUser || !user.emailVerified) {
        alert("Please sign in using a verified Google account.");
        window.location.href = "login.html";
        return;
    }

    fullName.value = user.displayName || "";
    schoolEmail.value = user.email || "";

    try {
        const adminSnap = await getDoc(
            doc(db, "adminAllowlist", user.uid)
        );

        if (adminSnap.exists()) {
            window.location.href = "admin-dashboard.html";
            return;
        }

        const applicationRef = doc(
            db, "adminApplications", user.uid
        );

        const applicationSnap = await getDoc(applicationRef);

        if (applicationSnap.exists()) {
            const application = applicationSnap.data();

            applicationStatus.style.display = "block";
            applicationStatus.textContent =
                `Your administrator application status: ${application.status}`;

            submitBtn.disabled = true;
            submitBtn.textContent = "Application Already Submitted";
        }

    } catch (error) {
        console.error("Application status check failed:", error);
        alert("Unable to check your application status.");
    }
});

submitBtn.addEventListener("click", async () => {
    if (!currentUser) {
        alert("Please sign in first.");
        return;
    }

    if (
        !fullName.value.trim() ||
        !schoolEmail.value.trim() ||
        !position.value ||
        !reason.value.trim()
    ) {
        alert("Please complete all required fields.");
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    try {
        const applicationRef = doc(
            db, "adminApplications", currentUser.uid
        );

        const existing = await getDoc(applicationRef);

        if (existing.exists()) {
            applicationStatus.style.display = "block";
            applicationStatus.textContent =
                `Your administrator application status: ${existing.data().status}`;

            submitBtn.textContent = "Application Already Submitted";
            return;
        }

        await setDoc(applicationRef, {
            userId: currentUser.uid,
            fullName: currentUser.displayName || fullName.value.trim(),
            schoolEmail: currentUser.email.toLowerCase(),
            position: position.value,
            reason: reason.value.trim(),
            status: "pending",
            submittedAt: serverTimestamp()
        });

        applicationStatus.style.display = "block";
        applicationStatus.textContent =
            "Your administrator application has been submitted and is awaiting review.";

        submitBtn.textContent = "Application Submitted";

        alert("Your application has been submitted successfully.");

    } catch (error) {
        console.error("Application submission error:", error);

        alert(
            "Unable to submit your application: " + error.message
        );

        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Application";
    }
});