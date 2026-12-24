/* Service worker do Aquilae System.
 * Objetivo: permitir instalar o app e mostrar uma página amigável sem internet.
 * Não guarda páginas nem dados do painel (nada de informação de cliente em cache). */
const VERSION = "aq-v3";
const STATIC = `${VERSION}-static`;
const PRECACHE = ["/offline.html", "/brand/pwa-192.png", "/brand/pwa-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // páginas: sempre da rede; sem internet, mostra a página offline
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }

  // arquivos estáticos versionados: cache primeiro
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/brand/")) {
    e.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }),
    );
  }
});

/* ===== Avisos no celular =====
 * O aviso chega cifrado do servidor da Aquilae; aqui só mostramos e abrimos a tela certa ao tocar. */
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { /* sem conteúdo: mostra o aviso padrão */ }
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || "Aquilae", {
      body: d.body || "Você tem um aviso novo.",
      icon: "/brand/pwa-192.png",
      badge: "/brand/aviso-96.png",
      tag: d.id || "aquilae",
      lang: "pt-BR",
      data: { id: d.id || null },
    });
    if (typeof d.unread === "number" && self.navigator.setAppBadge) await self.navigator.setAppBadge(d.unread).catch(() => {});
    const abertas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    abertas.forEach((c) => c.postMessage({ type: "aq-aviso" }));
  })());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const id = e.notification.data && e.notification.data.id;
  const url = new URL(id ? `/app/notificacoes/abrir/${id}` : "/app/notificacoes", self.location.origin).href;
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const janela = abertas.find((c) => new URL(c.url).pathname.startsWith("/app"));
    if (janela) {
      await janela.focus();
      if (janela.navigate) { try { await janela.navigate(url); return; } catch { /* abre outra janela */ } }
    }
    await self.clients.openWindow(url);
  })());
});
