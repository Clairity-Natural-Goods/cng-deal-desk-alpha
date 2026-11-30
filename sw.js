/**
 * CNG Deal Desk Alpha V2 — Service Worker
 * Purpose: Safe, offline-capable app shell caching.
 * Security: Strictly excludes authentication tokens and private Supabase API queries.
 */

const CACHE_NAME = "cng-deal-desk-shell-v3";
const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/assets/icon-192.svg",
  "/assets/icon-512.svg",
  "/assets/env-config.js",
  "/assets/index-y0Vz-zph.css",
  "/assets/utils-fF95r_SJ.js",
  "/assets/index-A159RRyL.js",
  "/assets/auth/entry.js?v=2.0.4",
  "/assets/auth/LoginPage.js",
  "/assets/auth/RegisterPage.js",
  "/assets/auth-bg.jpg",
];

// Install Event: Pre-cache App Shell (resilient per-asset settling)
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          APP_SHELL.map((url) =>
            cache.add(url).catch((err) => {
              console.warn("PWA: Shell asset precache notice:", url, err);
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

// Activate Event: Clean up stale caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Fetch Event: Network-First for HTML & JS chunks, Cache-First for static assets, Bypass for APIs
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // 1. Strict Exclusions: NEVER cache cross-origin, Supabase, backend APIs, or Auth endpoints
  if (
    url.origin !== self.location.origin ||
    url.hostname.includes("supabase.co") ||
    url.pathname.startsWith("/auth/v1/") ||
    url.pathname.startsWith("/rest/v1/") ||
    req.method !== "GET"
  ) {
    return; // Pass through directly to network
  }

  // 2. Navigation / HTML pages: Network-First with safe Cache Fallback
  if (req.mode === "navigate" || req.destination === "document") {
    event.respondWith(
      fetch(req)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          return (
            cached ||
            (await caches.match("/index.html")) ||
            (await caches.match("/")) ||
            new Response("Offline", {
              status: 503,
              statusText: "Service Unavailable",
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            })
          );
        })
    );
    return;
  }

  // 3. JavaScript chunks: Network-First with safe Cache Fallback (never cache HTML 404/fallback responses)
  if (url.pathname.startsWith("/assets/") && url.pathname.endsWith(".js")) {
    event.respondWith(
      fetch(req)
        .then((networkResp) => {
          const contentType = (networkResp.headers.get("content-type") || "").toLowerCase();
          if (networkResp && networkResp.status === 200 && !contentType.includes("text/html")) {
            const clone = networkResp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return networkResp;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          return new Response("/* offline */", {
            status: 503,
            statusText: "Service Unavailable",
            headers: { "Content-Type": "application/javascript; charset=utf-8" },
          });
        })
    );
    return;
  }

  // 4. Other Static Assets: Cache-First with safe Network Fallback
  if (url.pathname.startsWith("/assets/") || url.pathname.endsWith(".webmanifest") || url.pathname.endsWith(".svg")) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) {
          // Revalidate in background safely
          fetch(req)
            .then((networkResp) => {
              const contentType = (networkResp.headers.get("content-type") || "").toLowerCase();
              if (networkResp && networkResp.status === 200 && !contentType.includes("text/html")) {
                caches.open(CACHE_NAME).then((cache) => cache.put(req, networkResp)).catch(() => {});
              }
            })
            .catch(() => {});
          return cached;
        }
        return fetch(req)
          .then((networkResp) => {
            const contentType = (networkResp.headers.get("content-type") || "").toLowerCase();
            if (networkResp && networkResp.status === 200 && !contentType.includes("text/html")) {
              const clone = networkResp.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
            }
            return networkResp;
          })
          .catch(
            () =>
              new Response("", {
                status: 503,
                statusText: "Service Unavailable",
                headers: { "Content-Type": "text/plain; charset=utf-8" },
              })
          );
      })
    );
    return;
  }

  // Default: Network with safe Cache Fallback
  event.respondWith(
    fetch(req).catch(async () => {
      const cached = await caches.match(req);
      return (
        cached ||
        new Response("", {
          status: 503,
          statusText: "Service Unavailable",
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        })
      );
    })
  );
});
