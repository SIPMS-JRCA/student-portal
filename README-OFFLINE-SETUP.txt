SIPMS OFFLINE SUPPORT PATCH

HOW TO APPLY
1. Back up your current SIPMS project folder.
2. Extract this ZIP.
3. Copy its contents into the root of your SIPMS project.
4. Allow the modified student HTML files to replace the existing copies.
5. Keep all folders and filenames in the same structure.
6. Commit and push the changes to GitHub Pages.
7. Open the deployed site while online, visit each student page once, then test offline.

WHAT THIS PATCH ADDS
- sw.js: caches the student pages and existing local CSS, JavaScript, and images.
- manifest.webmanifest and two app icons: PWA installation metadata.
- js/offline-status.js: shows an offline warning and registers the service worker.
- offline.html: fallback page for a page that has not been cached.

LIMITATIONS
- Cached pages and local files can load offline; this does not make live Firebase
  announcements, weather, emergency alerts, or drills automatically available.
- Incident report submission still requires internet. This patch does not queue
  reports for later submission.
- Google Fonts, Font Awesome CDN resources, and Firebase SDK modules are external
  dependencies and may not load offline.
- Cached emergency information may be outdated. Reconnect to verify current alerts.
- Service workers require HTTPS (GitHub Pages provides HTTPS) or localhost.
- The first visit must be online so the browser can install and populate the cache.
