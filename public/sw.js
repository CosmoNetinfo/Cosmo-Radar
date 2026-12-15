// Cosmo Radar service worker: serve solo a rendere l'app installabile.
// NON mette in cache pagine, dati, API o download: tutto passa dalla rete,
// cosi' i dati privati restano protetti dalla password e sempre aggiornati.
self.addEventListener("install", (evento) => {
  self.skipWaiting();
});
self.addEventListener("activate", (evento) => {
  evento.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", () => {
  // Nessuna cache: lascia fare al browser e alla rete.
});
