const CACHE_NAME = "family-guy-roulette-v1";

const APP_FILES = [
	"./",
	"./index.html",
	"./style.css",
	"./script.js",
	"./manifest.json",
	"./icon-192.PNG",
	"./icon-512.PNG",
	"./Famig___.TTF"
];

self.addEventListener("install", function(event) {
	event.waitUntil(
		caches.open(CACHE_NAME)
		.then(function(cache) {
			return cache.addAll(APP_FILES);
		})
	);

	self.skipWaiting();
});

self.addEventListener("activate", function(event) {
	event.waitUntil(
		caches.keys()
		.then(function(cacheNames) {
			return Promise.all(
				cacheNames.map(function(cacheName) {
					if (cacheName !== CACHE_NAME) {
						return caches.delete(cacheName);
					}

					return null;
				})
			);
		})
	);

	self.clients.claim();
});

self.addEventListener("fetch", function(event) {
	if (event.request.method !== "GET") {
		return;
	}

	event.respondWith(
		caches.match(event.request)
		.then(function(cachedResponse) {
			if (cachedResponse) {
				return cachedResponse;
			}

			return fetch(event.request);
		})
	);
});