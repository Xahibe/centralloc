const CACHE_STATIC = "centralloc-static-v3";
const CACHE_DYNAMIC = "centralloc-dynamic-v3";
const OFFLINE = "/offline.html";

const STATIC_ASSETS = [OFFLINE, "/manifest.json", "/logo.svg", "/no-photo.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_STATIC).then((cache) => cache.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_STATIC && key !== CACHE_DYNAMIC).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Jamais de cache pour les envois, les données ou les autres domaines.
  // Sans connexion, une demande doit échouer visiblement plutôt que sembler envoyée.
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    // Administration : rien n'est gardé sur le téléphone, on affiche seulement la page « pas de connexion ».
    event.respondWith(
      url.pathname.startsWith("/admin") ? fetch(request).catch(() => caches.match(OFFLINE)) : networkFirst(request)
    );
    return;
  }

  // Seuls les fichiers qui ne changent pas sous la même adresse sont servis depuis le cache.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_DYNAMIC);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return (await caches.match(request)) || caches.match(OFFLINE);
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE_STATIC);
    cache.put(request, response.clone());
  }
  return response;
}

// Notifications de l'application de gestion
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data.json();
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title || "CentralLoc", {
      body: data.body || "Ouvrez l’application pour voir les nouveautés.",
      icon: "/icons/gestion-192x192.png",
      badge: "/icons/icon-72x72.png",
      tag: data.tag,
      lang: "fr",
      data: { url: data.url || "/admin" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/admin", self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (list) => {
      const open = list.find((c) => new URL(c.url).pathname.startsWith("/admin"));
      if (!open) return clients.openWindow(url.href);
      await open.focus();
      return open.navigate(url.href).catch(() => clients.openWindow(url.href));
    })
  );
});
