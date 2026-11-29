'use strict';
// Minimal service worker: activates immediately and pre-fetches video URLs sent by launch.js
// ({type:'warm-videos', urls:[...]}) so the browser HTTP cache is warm when a clip plays.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('message', event => {
  if (event.data?.type !== 'warm-videos' || !Array.isArray(event.data.urls)) return;
  event.waitUntil((async () => {
    for (const url of event.data.urls) {
      try {
        const response = await fetch(url, {priority: 'low', cache: 'force-cache'});
        if (response.ok) await response.body?.pipeTo(new WritableStream());
      } catch { /* offline or blocked: native video playback still works */ }
    }
  })());
});
