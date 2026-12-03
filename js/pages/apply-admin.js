
import { auth, db } from "../firebase.js";

import {
    GoogleAuthProvider,
    signInWithPopup,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const applicationForm =
    document.getElementById("applicationForm");

const fullName =
    document.getElementById("fullName");

const schoolEmail =
    document.getElementById("schoolEmail");

const submitBtn =
    document.getElementById("submitApplication");

const applicationStatus =
    document.getElementById("applicationStatus");

const googleSignInSection =
    document.getElementById("googleSignInSection");

const googleSignInBtn =
    document.getElementById("googleSignInBtn");

const provider = new GoogleAuthProvider();

let currentUser = null;

function showStatus(message, type) {
    applicationStatus.style.display = "block";
    applicationStatus.textContent = message;

    applicationStatus.style.background =
        type === "success" ? "#dcfce7" : "#fee2e2";

    applicationStatus.style.color =
        type === "success" ? "#166534" : "#991b1b";
}

function isGoogleUser(user) {
    return user?.providerData.some(
        (item) => item.providerId === "google.com"
    );
}

onAuthStateChanged(auth, (user) => {
    currentUser = user;

    if (
        user &&
        user.emailVerified &&
        user.email &&
        isGoogleUser(user)
    ) {
        schoolEmail.value = user.email.toLowerCase();

        googleSignInSection.style.display = "none";
        applicationForm.style.display = "block";
    } else {
        googleSignInSection.style.display = "block";
        applicationForm.style.display = "none";
    }
});

googleSignInBtn.addEventListener("click", async () => {
    googleSignInBtn.disabled = true;
    googleSignInBtn.textContent = "Signing in...";

    try {
        await signInWithPopup(auth, provider);
    } catch (error) {
        console.error("Google sign-in error:", error);

        showStatus(
            error.message || "Unable to sign in with Google.",
            "error"
        );
    }

    googleSignInBtn.disabled = false;
    googleSignInBtn.innerHTML =
        '<i class="fa-brands fa-google"></i> Continue with Google';
});

applicationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (
        !currentUser ||
        !currentUser.emailVerified ||
        !currentUser.email ||
        !isGoogleUser(currentUser)
    ) {
        showStatus(
            "Please sign in with a verified Google account first.",
            "error"
        );
        return;
    }

    const applicantName = fullName.value.trim();
    const applicantEmail = currentUser.email.toLowerCase();

    if (applicantName.length < 2) {
        showStatus("Please enter your full name.", "error");
        return;
    }

    if (applicantName.length > 100) {
        showStatus("Your name is too long.", "error");
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting Request...";

    try {
        await addDoc(collection(db, "adminApplications"), {
            uid: currentUser.uid,
            fullName: applicantName,
            schoolEmail: applicantEmail,
            status: "pending",
            submittedAt: serverTimestamp()
        });

        showStatus(
            "Your request has been submitted successfully. " +
            "Please wait for an administrator to review it.",
            "success"
        );

        applicationForm.reset();
        schoolEmail.value = applicantEmail;

        submitBtn.textContent = "Request Submitted";
    } catch (error) {
        console.error("Application submission error:", error);

        showStatus(
            "Unable to submit your request. Please try again later.",
            "error"
        );

        submitBtn.disabled = false;
        submitBtn.innerHTML =
            '<i class="fa-solid fa-paper-plane"></i> Submit Request';
    }
});
