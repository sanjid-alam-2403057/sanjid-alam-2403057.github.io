// Bump CACHE_VERSION (e.g., "portfolio-v2") whenever you update your portfolio info
// so visitors' phones and laptops automatically refresh with your new changes.
const CACHE_VERSION = "portfolio-v1";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./script.js",
  "./assets/logo.svg",
  "./assets/profile.jpg",
  "./assets/gallery/gca-excellence-cert.jpg",
  "./assets/gallery/ieee-ml-dl-cert.jpg",
  "./assets/gallery/sustainable-powerhouse-team.jpg",
  "./assets/gallery/science-olympiad-stage.jpg",
  "./assets/gallery/best-student-2024.jpg",
  "./assets/gallery/science-fair-2024.jpg",
  "./assets/gallery/sampriti-editorial.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => (key !== CACHE_VERSION ? caches.delete(key) : null))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Always fetch live data for guestbook, GitHub API, and external services
  if (
    url.origin !== self.location.origin ||
    url.pathname.endsWith("/notes.json") ||
    url.pathname.endsWith("/sw.js")
  ) {
    return;
  }

  // Cache-first for static portfolio assets: instant load on repeat visits
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
        }
        return response;
      });
    })
  );
});
