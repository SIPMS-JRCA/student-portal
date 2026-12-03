
import { auth, db } from "./firebase.js";

import {
    GoogleAuthProvider,
    signInWithPopup,
    signOut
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
        googleLoginBtn.innerHTML = "Signing in...";

        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            const isGoogleAccount = user.providerData.some(
                (item) => item.providerId === "google.com"
            );

            if (!isGoogleAccount || !user.emailVerified || !user.email) {
                await signOut(auth);
                throw new Error(
                    "Please sign in using a verified Google account."
                );
            }

            const adminRef = doc(
                db,
                "adminAllowlist",
                user.uid
            );

            const adminSnap = await getDoc(adminRef);

            const approvedEmail = adminSnap.exists()
                ? String(adminSnap.data().email || "")
                    .trim()
                    .toLowerCase()
                : "";

            const signedInEmail = user.email.trim().toLowerCase();

            if (
                adminSnap.exists() &&
                approvedEmail === signedInEmail
            ) {
                window.location.replace("admin-dashboard.html");
                return;
            }

            await signOut(auth);

            alert(
                "Your Google account is not yet approved " +
                "for administrator access. You may request " +
                "administrator access using the application form."
            );

        } catch (error) {
            console.error("Administrator login error:", error);

            if (error.code !== "auth/popup-closed-by-user") {
                alert(
                    error.message ||
                    "Unable to sign in with Google."
                );
            }
        } finally {
            googleLoginBtn.disabled = false;
            googleLoginBtn.innerHTML =
                '<i class="fa-brands fa-google"></i> ' +
                'Continue with Google';
        }
    });
}
