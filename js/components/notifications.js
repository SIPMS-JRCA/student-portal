import { db } from "../firebase.js";

import {
    collection,
    query,
    orderBy,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

// ======================================
// Elements
// ======================================

const bell = document.getElementById("notificationBell");
const badge = document.getElementById("notificationCount");
const panel = document.getElementById("notificationPanel");
const list = document.getElementById("notificationList");

let firstLoad = true;

// ======================================
// Toggle Panel
// ======================================

if (bell && panel) {

    bell.addEventListener("click", (e) => {

        e.stopPropagation();

        panel.classList.toggle("show");

    });

}

// ======================================
// Close when clicking outside
// ======================================

document.addEventListener("click", (e) => {

    if (!panel) return;

    if (

        !panel.contains(e.target) &&

        !bell.contains(e.target)

    ) {

        panel.classList.remove("show");

    }

});

if (panel) {

    panel.addEventListener("click", (e) => {

        e.stopPropagation();

    });

}

// ======================================
// Browser Permission
// ======================================

if ("Notification" in window) {

    Notification.requestPermission();

}

// ======================================
// Listen to Notifications Collection
// ======================================

const q = query(

    collection(db, "notifications"),

    orderBy("createdAt", "desc")

);

onSnapshot(q, snapshot => {

    // -----------------------------
    // Badge
    // -----------------------------

    if (badge) {

        badge.textContent = snapshot.size;

    }

    // -----------------------------
    // Some pages have no panel.
    // Exit safely.
    // -----------------------------

    if (!list) {

        firstLoad = false;

        return;

    }

    list.innerHTML = "";

    if (snapshot.empty) {

        list.innerHTML = `

            <p>No notifications yet.</p>

        `;

        return;

    }

    snapshot.forEach(doc => {

        const data = doc.data();

        let icon = "fa-bell";
        let color = "#2563EB";

        switch(data.type){

            case "announcement":
                icon = "fa-bullhorn";
                color = "#2563EB";
                break;

            case "weather":
                icon = "fa-cloud-sun-rain";
                color = "#0EA5E9";
                break;

            case "drill":
                icon = "fa-calendar-days";
                color = "#10B981";
                break;

            case "emergency":
                icon = "fa-triangle-exclamation";
                color = "#DC2626";
                break;

        }

        const date = data.createdAt
            ? data.createdAt.toDate().toLocaleString()
            : "";

        list.innerHTML += `

            <div class="notification-item">

                <h4 style="color:${color}">

                    <i class="fa-solid ${icon}"></i>

                    ${data.title}

                </h4>

                <p>

                    ${data.message}

                </p>

                <small>

                    ${date}

                </small>

            </div>

        `;

    });

    // -----------------------------
    // Don't popup on first load
    // -----------------------------

    if(firstLoad){

        firstLoad = false;

        return;

    }

    const latest = snapshot.docs[0].data();

    showToast(latest);

});

// ======================================
// Toast
// ======================================

function showToast(notification){

    const toast = document.createElement("div");

    toast.className = "toast";

    toast.innerHTML = `

        <strong>${notification.title}</strong>

        <p>${notification.message}</p>

    `;

    document.body.appendChild(toast);

    if(

        "Notification" in window &&

        Notification.permission === "granted"

    ){

        new Notification(

            notification.title,

            {

                body: notification.message

            }

        );

    }

    setTimeout(()=>{

        toast.remove();

    },5000);

}