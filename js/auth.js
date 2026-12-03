import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const passwordInput = document.getElementById("password");

if (passwordInput) {

    const lengthRule = document.getElementById("lengthRule");
    const upperRule = document.getElementById("upperRule");
    const numberRule = document.getElementById("numberRule");
    const specialRule = document.getElementById("specialRule");

    passwordInput.addEventListener("input", () => {

        const password = passwordInput.value;

        const hasLength = password.length >= 8;
        const hasUpper = /[A-Z]/.test(password);
        const hasNumber = /\d/.test(password);
        const validCharacters = /^[A-Za-z0-9_-]*$/.test(password);

        updateRule(lengthRule, hasLength, "At least 8 characters");
        updateRule(upperRule, hasUpper, "At least 1 uppercase letter");
        updateRule(numberRule, hasNumber, "At least 1 number");
        updateRule(specialRule, validCharacters, 'Only letters, numbers, "-" and "_"');

    });

    function updateRule(element, valid, text){

        if(valid){

            element.textContent = "✅ " + text;
            element.className = "valid";

        }else{

            element.textContent = "❌ " + text;
            element.className = "invalid";

        }

    }

}

function capitalizeWords(text){

    return text
        .toLowerCase()
        .split(" ")
        .filter(word => word !== "")
        .map(word =>
            word.charAt(0).toUpperCase() +
            word.slice(1)
        )
        .join(" ");

}

// =======================
// LOGIN
// =======================

const loginBtn = document.getElementById("loginBtn");

if (loginBtn) {

    loginBtn.addEventListener("click", async () => {

        const email =
            document.getElementById("loginEmail").value.trim();

        const password =
            document.getElementById("loginPassword").value;

        try {

            const userCredential = await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            const userDoc = await getDoc(
                doc(db, "users", userCredential.user.uid)
            );

            if (!userDoc.exists()) {

                alert("User record not found.");

                return;

            }

            const userData = userDoc.data();

            console.log("Role:", userData.role);

            if (userData.role === "admin") {

                console.log("Redirecting to Admin Dashboard");

                window.location.href = "admin-dashboard.html";

            } else {

                console.log("Redirecting to Student Dashboard");

                window.location.href = "dashboard.html";

            }

        } catch (error) {

            console.error(error);

            alert("Incorrect email or password.");

        }

    });

}