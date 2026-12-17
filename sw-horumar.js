// Horumarkayga: service worker fudud si app-ka loogu daro shaashadda. Wax kaydin ah ma sameeyo (xogtu mar walba waa cusub).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
