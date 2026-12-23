// Minimal service worker: only here so the app meets PWA installability
// criteria (a controlling service worker with a fetch handler). It caches
// nothing on purpose — this app's data is live Firestore, and serving a
// stale offline copy of a schedule would be actively misleading.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
