/* SIPMS static offline cache. Live Firebase content still needs connectivity
   unless separately supported by Firestore offline persistence. */
const CACHE_NAME = "sipms-static-v1";
const OFFLINE_PAGE = "./offline.html";
const PRECACHE_URLS = [
    "./",
    "./offline.html",
    "./dashboard.html",
    "./guides.html",
    "./fire-guide.html",
    "./earthquake-guide.html",
    "./flood-guide.html",
    "./typhoon-guide.html",
    "./guide-details.html",
    "./contacts.html",
    "./announcements.html",
    "./incidentReports.html",
    "./css/admin-dashboard.css",
    "./css/admin-drills.css",
    "./css/admin-emergency.css",
    "./css/admin-guides.css",
    "./css/admin-incidents.css",
    "./css/admin-management.css",
    "./css/admin-profile.css",
    "./css/admin-users.css",
    "./css/admin-weather.css",
    "./css/admin.css",
    "./css/announcements-modern.css",
    "./css/announcements.css",
    "./css/apply-admin.css",
    "./css/auth.css",
    "./css/contacts-modern.css",
    "./css/contacts.css",
    "./css/dashboard-modern.css",
    "./css/dashboard-v2.css",
    "./css/dashboard.css",
    "./css/drills-modern.css",
    "./css/drills.css",
    "./css/earthquake-guide-modern.css",
    "./css/earthquake-guide.css",
    "./css/emergency.css",
    "./css/fire-guide-modern.css",
    "./css/fire-guide.css",
    "./css/flood-guide-modern.css",
    "./css/flood-guide.css",
    "./css/guide-details-modern.css",
    "./css/guide-details.css",
    "./css/guides-modern.css",
    "./css/guides.css",
    "./css/incidentReports-modern.css",
    "./css/incidentReports.css",
    "./css/notifications.css",
    "./css/profile.css",
    "./css/responsive.css",
    "./css/student-emergency.css",
    "./css/style-old.css",
    "./css/style.css",
    "./css/theme.css",
    "./css/typhoon-guide-modern.css",
    "./css/typhoon-guide.css",
    "./css/users.css",
    "./css/weather.css",
    "./images/JRCA LOGO.jpg",
    "./images/default-profile.png",
    "./images/maps/main/ground.png",
    "./js/auth.js",
    "./js/components/adminGuard.js",
    "./js/components/adminSidebar.js",
    "./js/components/notifications.js",
    "./js/components/studentGuard.js",
    "./js/components/studentSidebar.js",
    "./js/dashboard-modern.js",
    "./js/firebase.js",
    "./js/googleAdminLogin.js",
    "./js/pages/admin-applications.js",
    "./js/pages/admin-dashboard.js",
    "./js/pages/admin-drills.js",
    "./js/pages/admin-emergency.js",
    "./js/pages/admin-guides.js",
    "./js/pages/admin-incidents.js",
    "./js/pages/admin-profile.js",
    "./js/pages/admin-users.js",
    "./js/pages/admin-weather.js",
    "./js/pages/admin.js",
    "./js/pages/announcements.js",
    "./js/pages/apply-admin.js",
    "./js/pages/dashboard.js",
    "./js/pages/drills.js",
    "./js/pages/emergency.js",
    "./js/pages/guide-details.js",
    "./js/pages/guides.js",
    "./js/pages/incidentReports.js",
    "./js/pages/profile.js",
    "./js/pages/student-emergency.js",
    "./js/pages/users.js",
    "./js/pages/weather.js",
    "./js/script.js",
    "./js/services/announcementService.js",
    "./js/services/drillService.js",
    "./js/services/emergencyService.js",
    "./js/services/guideService.js",
    "./js/services/incidentReportService.js",
    "./js/services/notificationService.js",
    "./js/services/userService.js",
    "./js/services/weatherService.js",
    "./js/session.js",
    "./js/sessionCheck.js"
];

self.addEventListener("install", (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await Promise.allSettled(PRECACHE_URLS.map(async (url) => {
            try {
                const response = await fetch(url, { cache: "reload" });
                if (response && response.ok) await cache.put(url, response);
            } catch (error) {
                console.warn("SIPMS cache skipped:", url, error);
            }
        }));
        await self.skipWaiting();
    })());
});

self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => {
            if (key.startsWith("sipms-static-") && key !== CACHE_NAME) return caches.delete(key);
        }));
        await self.clients.claim();
    })());
});

self.addEventListener("fetch", (event) => {
    const request = event.request;
    if (request.method !== "GET") return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (request.mode === "navigate") {
        event.respondWith((async () => {
            try {
                const response = await fetch(request);
                if (response && response.ok) {
                    const cache = await caches.open(CACHE_NAME);
                    await cache.put(request, response.clone());
                }
                return response;
            } catch (error) {
                const cached = await caches.match(request, { ignoreSearch: true });
                if (cached) return cached;
                const offline = await caches.match(OFFLINE_PAGE);
                return offline || new Response("SIPMS is offline. Please reconnect and try again.", {
                    status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
                });
            }
        })());
        return;
    }

    event.respondWith((async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        try {
            const response = await fetch(request);
            if (response && response.ok) {
                const cache = await caches.open(CACHE_NAME);
                cache.put(request, response.clone());
            }
            return response;
        } catch (error) {
            return new Response("", { status: 503, statusText: "Offline" });
        }
    })());
});
