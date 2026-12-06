// SIPMS offline status indicator and service-worker registration.
(function () {
    function updateOfflineNotice() {
        let notice = document.getElementById("sipmsOfflineNotice");
        if (!notice) {
            notice = document.createElement("div");
            notice.id = "sipmsOfflineNotice";
            notice.setAttribute("role", "status");
            notice.style.cssText = [
                "position:sticky", "top:0", "z-index:9999", "padding:10px 16px",
                "text-align:center", "font:600 13px/1.4 Inter,Arial,sans-serif",
                "background:#fff4d6", "color:#754c00", "border-bottom:1px solid #f1d58a"
            ].join(";");
            document.body.prepend(notice);
        }
        if (!navigator.onLine) {
            notice.textContent = "You are offline. Only previously saved information is available. Live updates and incident report submissions require an internet connection.";
            notice.hidden = false;
        } else {
            notice.textContent = "";
            notice.hidden = true;
        }
    }
    window.addEventListener("online", updateOfflineNotice);
    window.addEventListener("offline", updateOfflineNotice);
    window.addEventListener("DOMContentLoaded", updateOfflineNotice);
    updateOfflineNotice();

    if ("serviceWorker" in navigator) {
        window.addEventListener("load", function () {
            navigator.serviceWorker.register("./sw.js").catch(function (error) {
                console.error("SIPMS offline support could not start:", error);
            });
        });
    }
})();
