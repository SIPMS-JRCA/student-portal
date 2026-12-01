import { auth, db } from "../firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

export function protectAdminPage() {
    onAuthStateChanged(auth, async (user) => {
        if (!user) {
            window.location.href = "login.html";
            return;
        }

        try {
            if (!user.emailVerified || !user.email) {
                window.location.href = "login.html";
                return;
            }

            const adminSnap = await getDoc(
                doc(db, "adminAllowlist", user.uid)
            );

            if (
                !adminSnap.exists() ||
                adminSnap.data().email !== user.email.toLowerCase()
            ) {
                alert("You are not authorized to access this page.");
                window.location.href = "dashboard.html";
            }

        } catch (error) {
            console.error("Admin authorization error:", error);
            alert("Unable to verify administrator access.");
            window.location.href = "dashboard.html";
        }
    });
}