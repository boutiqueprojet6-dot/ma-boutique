// Service worker du panneau admin : permet d'installer le panneau comme une
// application. Aucune donnée n'est mise en cache (elles sont personnelles) :
// tout passe par le réseau ; sans connexion, une page simple l'indique.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(
    fetch(e.request).catch(() => new Response(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Boutipro Admin</title>' +
      '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0b14;color:#e5e7eb;font-family:system-ui,sans-serif;text-align:center;padding:24px">' +
      '<div><div style="font-size:42px">📡</div><h2>Pas de connexion internet</h2><p style="color:#9ca3af">Le panneau admin a besoin d\'internet. Reconnectez-vous puis réessayez.</p>' +
      '<button onclick="location.reload()" style="margin-top:10px;padding:12px 18px;border:none;border-radius:12px;background:#4f46e5;color:#fff;font-weight:700;font-size:15px">Réessayer</button></div></body>',
      { headers: { "Content-Type": "text/html; charset=utf-8" } }
    ))
  );
});
