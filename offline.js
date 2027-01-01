const build = '669f3d00bbf1ac1f', files = ["assets/databook-LEeDK11w.webp","assets/direct-arcade-94UsRzD6.js","assets/host.worker-BnO8Q1z8.js","assets/index-BquAxan9.css","assets/index-C2xl9awY.js","assets/portrait-16-BbSGMiB4.png","assets/portrait-180-Bk55BEoi.png","assets/portrait-32-jT7cViJO.png","assets/portrait-48-lwWe-cda.png","assets/shell-C2ckVea4.png","assets/wardrobe-BTiDLYNX.png","drawn/ak47.png","drawn/bowie.png","drawn/pistol.png","drawn/scavenger.png","drawn/shotgun.png","environment/checkpoint.webp","environment/column-concrete.png","environment/court-dusk.webp","environment/crate-reinforced-wood.png","environment/foundry.webp","environment/loading.webp","environment/rooftop.webp","environment/room-backdrops.png","environment/skyline-dusk.webp","environment/underpass.webp","index.html","manifest.webmanifest","portrait-192.png","portrait-512.png","portrait-maskable-512.png","reactions/batClang.wav","reactions/batCrack.wav","reactions/batThwack.wav","reactions/bladePickup.wav","reactions/grabPickup.wav","reactions/sawBite.wav","reactions/sawBite2.wav","reactions/sawEngine.wav","reactions/voice1.wav","reactions/voice2.wav","reactions/voice3.wav","reactions/voice4.wav","reference/blocked.wav","reference/blocked2.wav","reference/bosses.png","reference/bulletHit.wav","reference/bulletHit2.wav","reference/bulletHit3.wav","reference/city.png","reference/column-trim.png","reference/death.wav","reference/death2.wav","reference/explosion.wav","reference/explosion2.wav","reference/fall.wav","reference/ground-trim.png","reference/hairs.png","reference/hazard-trim.png","reference/hit.wav","reference/hit2.wav","reference/hit3.wav","reference/hit4.wav","reference/landing.wav","reference/landing2.wav","reference/landing3.wav","reference/light.png","reference/metalHit.wav","reference/metalHit2.wav","reference/metalHit3.wav","reference/ragdoll.png","reference/reload.wav","reference/reloadEnd.wav","reference/reloadInsert.wav","reference/rifleShot.wav","reference/rocketShot.mp3","reference/rocketShot2.mp3","reference/shot.wav","reference/shot2.wav","reference/shotgunShot.wav","reference/smgShot.wav","reference/smgShot2.wav","reference/swing.wav","reference/swing2.wav","reference/swing3.wav","reference/swing4.wav","reference/swordHit.wav","reference/swordHit2.wav","reference/swords.png","reference/weapons.png","weapons/megachette.png","weapons/minigun.png","music/black-circuit.mp3","music/concrete-echo.mp3","music/dockside-drive.mp3","music/lockdown.mp3","music/overdrive.mp3","music/redline.mp3","music/skyline-rush.mp3"];
// Vite prepends the build ID and the list of game files for this release.
const root = self.registration.scope;
const prefix = 'rigdoll-arcade:' + root + ':';
const name = prefix + build;
const resources = new Set(files.map((file) => new URL(file, root).href));
const entry = new URL('index.html', root).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      try {
        // Limit concurrent downloads. A failed update must leave the working build intact.
        for (let i = 0; i < files.length; i += 4) {
          await cache.addAll(
            files
              .slice(i, i + 4)
              .map((file) => new Request(new URL(file, root), { cache: 'no-cache' })),
          );
        }
      } catch (error) {
        await caches.delete(name);
        throw error;
      }
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data !== 'activate-at-title') return;
  event.waitUntil(
    (async () => {
      // A second tab could still be playing the previous release.
      const tabs = (
        await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      ).filter((client) => client.url.startsWith(root));
      if (tabs.length === 1 && tabs[0].id === event.source.id) await self.skipWaiting();
      else event.source.postMessage('other-tabs');
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  const url = new URL(request.url);
  url.search = '';
  const key = url.href === root ? entry : url.href;
  if (!resources.has(key)) return;
  event.respondWith(
    (async () => {
      const cached = await caches.match(key, { cacheName: name, ignoreVary: true });
      return cached ?? fetch(request);
    })(),
  );
});
