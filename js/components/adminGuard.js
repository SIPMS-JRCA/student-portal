
import { auth, db } from "../firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

export function protectAdminPage() {

    return new Promise((resolve) => {

        const unsubscribe = onAuthStateChanged(
            auth,
            async (user) => {

                unsubscribe();

                if (!user) {
                    window.location.replace("admin-login.html");
                    resolve(false);
                    return;
                }

                try {

                    const isGoogleAccount =
                        user.providerData.some(
                            (item) =>
                                item.providerId === "google.com"
                        );

                    if (
                        !isGoogleAccount ||
                        !user.emailVerified ||
                        !user.email
                    ) {
                        window.location.replace(
                            "admin-login.html"
                        );

                        resolve(false);
                        return;
                    }

                    const adminRef = doc(
                        db,
                        "adminAllowlist",
                        user.uid
                    );

                    const adminSnapshot =
                        await getDoc(adminRef);

                    if (!adminSnapshot.exists()) {

                        alert(
                            "You are not authorized to access this page."
                        );

                        window.location.replace(
                            "admin-login.html"
                        );

                        resolve(false);
                        return;
                    }

                    const allowedEmail = String(
                        adminSnapshot.data().email || ""
                    ).trim().toLowerCase();

                    const authenticatedEmail =
                        user.email.trim().toLowerCase();

                    if (
                        allowedEmail !== authenticatedEmail
                    ) {

                        alert(
                            "Your Google account does not match " +
                            "the administrator record."
                        );

                        window.location.replace(
                            "admin-login.html"
                        );

                        resolve(false);
                        return;
                    }

                    resolve(true);

                } catch (error) {

                    console.error(
                        "Admin authorization error:",
                        error
                    );

                    alert(
                        "Unable to verify administrator access."
                    );

                    window.location.replace(
                        "admin-login.html"
                    );

                    resolve(false);

                }

            }
        );

    });

}
