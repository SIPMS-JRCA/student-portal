import { auth, db } from "../firebase.js";

import { 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";


onAuthStateChanged(auth, async (user) => {

    if (user) {

        console.log("User already logged in:", user.email);


        const userDoc = await getDoc(
            doc(db, "users", user.uid)
        );


        if (userDoc.exists()) {

            const userData = userDoc.data();


            if (userData.role === "admin") {

                window.location.href = "admin-dashboard.html";

            } else {

                window.location.href = "dashboard.html";

            }

        }

    }

});