
import { auth } from "../firebase.js";

import {
    signOut
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

export function loadAdminSidebar(activePage) {
    const sidebar = document.getElementById("sidebar");

    if (!sidebar) return;

    sidebar.innerHTML = `
        <div class="brand">
            <img
                src="images/JRCA LOGO.jpg"
                alt="JRCA Logo"
            >

            <div>
                <strong>JRCA</strong>
                <span>SIPMS Administrator</span>
            </div>
        </div>

        <div class="nav-label">ADMINISTRATION</div>

        <nav>
            <a
                href="admin-dashboard.html"
                class="nav-link ${
                    activePage === "dashboard" ? "active" : ""
                }"
            >
                <i class="fa-solid fa-house"></i>
                <span>Dashboard</span>
            </a>

            <a
                href="admin-applications.html"
                class="nav-link ${
                    activePage === "applications" ? "active" : ""
                }"
            >
                <i class="fa-solid fa-user-shield"></i>
                <span>Admin Requests</span>
            </a>

            <a
                href="admin-announcement.html"
                class="nav-link ${
                    activePage === "announcements" ? "active" : ""
                }"
            >
                <i class="fa-solid fa-bullhorn"></i>
                <span>Announcements & Alerts</span>
            </a>

            <a
                href="admin-incidents.html"
                class="nav-link ${
                    activePage === "incidents" ? "active" : ""
                }"
            >
                <i class="fa-solid fa-file-circle-exclamation"></i>
                <span>Incident Reports</span>
            </a>

            <a
                href="admin-evacuation.html"
                class="nav-link ${
                    activePage === "evacuation" ? "active" : ""
                }"
            >
                <i class="fa-solid fa-map-location-dot"></i>
                <span>Evacuation Maps</span>
            </a>
        </nav>

        <div class="sidebar-bottom">

            <div class="sidebar-note">
                <strong>Administrator Portal</strong>

                <p>
                    Manage safety information and help keep
                    the school community prepared.
                </p>
            </div>

            <button
                type="button"
                id="adminLogoutBtn"
                class="logout-btn"
            >
                <i class="fa-solid fa-right-from-bracket"></i>
                <span>Sign Out</span>
            </button>

        </div>
    `;

    // ======================================
    // MOBILE SIDEBAR
    // ======================================

    const menuBtn = document.getElementById("menuBtn");

    if (menuBtn) {
        menuBtn.addEventListener("click", event => {
            event.stopPropagation();

            const isOpen = sidebar.classList.toggle("open");

            menuBtn.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });
    }

    // Close sidebar when clicking a navigation link

    sidebar.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            sidebar.classList.remove("open");

            if (menuBtn) {
                menuBtn.setAttribute("aria-expanded", "false");
            }
        });
    });

    // Close sidebar when clicking outside

    document.addEventListener("click", event => {
        if (
            window.innerWidth <= 768 &&
            sidebar.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            menuBtn &&
            !menuBtn.contains(event.target)
        ) {
            sidebar.classList.remove("open");

            menuBtn.setAttribute("aria-expanded", "false");
        }
    });

    // ======================================
    // ADMINISTRATOR SIGN OUT
    // ======================================

    const logoutBtn =
        document.getElementById("adminLogoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
            const confirmed = confirm(
                "Are you sure you want to sign out?"
            );

            if (!confirmed) return;

            logoutBtn.disabled = true;

            try {
                await signOut(auth);

                window.location.replace("admin-login.html");

            } catch (error) {
                console.error("Sign-out error:", error);

                alert(
                    "Unable to sign out. Please try again."
                );

                logoutBtn.disabled = false;
            }
        });
    }
}

// ======================================
// CLOSE SIDEBAR
// ======================================

window.closeSidebar = function () {
    const sidebar = document.getElementById("sidebar");
    const menuBtn = document.getElementById("menuBtn");

    if (sidebar) {
        sidebar.classList.remove("open");
    }

    if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", "false");
    }
};
