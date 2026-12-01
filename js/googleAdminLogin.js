import { auth, db } from "./firebase.js";

import {
    GoogleAuthProvider,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const googleLoginBtn = document.getElementById("googleLoginBtn");

const provider = new GoogleAuthProvider();

if (googleLoginBtn) {
    googleLoginBtn.addEventListener("click", async () => {
        googleLoginBtn.disabled = true;
        googleLoginBtn.textContent = "Signing in...";

        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            if (!user.emailVerified || !user.email) {
                throw new Error("Please use a verified Google account.");
            }

            const adminRef = doc(db, "adminAllowlist", user.uid);
            const adminSnap = await getDoc(adminRef);

            if (
                adminSnap.exists() &&
                adminSnap.data().email === user.email.toLowerCase()
            ) {
                window.location.href = "admin-dashboard.html";
            } else {
                window.location.href = "apply-admin.html";
            }

        } catch (error) {
            console.error("Google sign-in error:", error);
            alert(error.message || "Unable to sign in with Google.");

            googleLoginBtn.disabled = false;
            googleLoginBtn.innerHTML =
                '<i class="fa-brands fa-google"></i> Continue with Google';
        }
    });
}