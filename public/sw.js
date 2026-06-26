const CACHE_STATIC = "centralloc-static-v1";
const CACHE_DYNAMIC = "centralloc-dynamic-v1";
const CACHE_LEADS = "centralloc-leads-v1";

const STATIC_ASSETS = [
  "/",
  "/search",
  "/nearby",
  "/offline",
  "/manifest.json",
  "/logo.svg",
  "/sample.jpg",
];

// Installation : mise en cache des assets statiques
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_STATIC).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activation : nettoyage des anciens caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_STATIC && key !== CACHE_DYNAMIC && key !== CACHE_LEADS)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Interception des requêtes
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Pour l'API leads : toujours tenter le réseau d'abord, puis mettre en cache pour sync
  if (url.pathname.startsWith("/api/leads")) {
    event.respondWith(networkFirstWithCache(event.request, CACHE_LEADS));
    return;
  }

  // Pour les pages HTML : Network First
  if (event.request.mode === "navigate") {
    event.respondWith(networkFirst(event.request));
    return;
  }

  // Pour les autres ressources : Cache First
  event.respondWith(cacheFirst(event.request));
});

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(CACHE_DYNAMIC);
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    return cached || caches.match("/offline");
  }
}

async function networkFirstWithCache(request, cacheName) {
  try {
    const response = await fetch(request);
    return response;
  } catch (error) {
    // Hors ligne : on stocke la requête pour la synchronisation future
    const cache = await caches.open(cacheName);
    const clone = request.clone();
    // On crée une réponse factice pour le client
    const fallback = new Response(JSON.stringify({ success: true, offline: true }), {
      headers: { "Content-Type": "application/json" },
      status: 202,
    });
    // On sauvegarde la requête pour la rejouer plus tard
    cache.put(request.url + Date.now(), clone);
    return fallback;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    const cache = await caches.open(CACHE_STATIC);
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    return new Response("", { status: 408 });
  }
}

// Synchronisation en arrière-plan
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-leads") {
    event.waitUntil(syncLeads());
  }
});

async function syncLeads() {
  const cache = await caches.open(CACHE_LEADS);
  const keys = await cache.keys();
  for (const request of keys) {
    try {
      await fetch(request);
      await cache.delete(request);
    } catch (error) {
      // Réessayera plus tard
    }
  }
}

// Notification push (préparation)
self.addEventListener("push", (event) => {
  const data = event.data?.json() || {};
  const options = {
    body: data.body || "Nouvelle disponibilité sur CentralLoc",
    icon: "/icons/icon-192x192.png",
    badge: "/icons/icon-72x72.png",
    data: { url: data.url || "/" },
  };
  event.waitUntil(self.registration.showNotification(data.title || "CentralLoc", options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url));
});