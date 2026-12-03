/* This domain used to host the hackathon site, which installed a caching service worker.
 * The company site doesn't use one: this file replaces it, clears its caches,
 * removes itself and reloads open tabs so visitors get the current site. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      await self.registration.unregister();
      const tabs = await self.clients.matchAll({ type: 'window' });
      tabs.forEach((t) => t.navigate(t.url));
    })(),
  );
});
