/* NEXSUS Platform - Service Worker */
/* Progressive Web App Support */

const CACHE_NAME = 'nexsus-v1.0.0';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Files to cache for offline functionality
const STATIC_CACHE_FILES = [
    '/',
    '/index.html',
    '/css/base.css',
    '/css/logo.css',
    '/css/matrix.css',
    '/css/sections.css',
    '/css/admin.css',
    '/css/responsive.css',
    '/js/matrix.js',
    '/js/logo.js',
    '/js/menu.js',
    '/js/sections.js',
    '/js/admin.js',
    '/js/forms.js',
    '/js/main.js',
    '/manifest.json'
];

// Dynamic cache patterns
const DYNAMIC_CACHE_PATTERNS = [
    /^https:\/\/fonts\.googleapis\.com/,
    /^https:\/\/fonts\.gstatic\.com/,
    /^https:\/\/cdnjs\.cloudflare\.com/
];

// Install event - cache static files
self.addEventListener('install', (event) => {
    console.log('🔧 Service Worker: Installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('📦 Service Worker: Caching static files');
                return cache.addAll(STATIC_CACHE_FILES);
            })
            .then(() => {
                console.log('✅ Service Worker: Installation complete');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('❌ Service Worker: Installation failed', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('🚀 Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('🗑️ Service Worker: Deleting old cache', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('✅ Service Worker: Activation complete');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve cached content or fetch from network
self.addEventListener('fetch', (event) => {
    const request = event.request;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip chrome-extension and other non-http requests
    if (!request.url.startsWith('http')) {
        return;
    }
    
    event.respondWith(
        handleFetchRequest(request, url)
    );
});

async function handleFetchRequest(request, url) {
    try {
        // Strategy 1: Cache First for static assets
        if (isStaticAsset(url)) {
            return await cacheFirst(request);
        }
        
        // Strategy 2: Network First for API calls and dynamic content
        if (isApiCall(url) || isDynamicContent(url)) {
            return await networkFirst(request);
        }
        
        // Strategy 3: Stale While Revalidate for external resources
        if (isExternalResource(url)) {
            return await staleWhileRevalidate(request);
        }
        
        // Default: Network First
        return await networkFirst(request);
        
    } catch (error) {
        console.error('Service Worker: Fetch error', error);
        return await handleFetchError(request, error);
    }
}

// Cache First Strategy
async function cacheFirst(request) {
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
        // Check if cache is still valid
        const cacheTime = await getCacheTime(request.url);
        if (cacheTime && (Date.now() - cacheTime < CACHE_DURATION)) {
            return cachedResponse;
        }
    }
    
    // Fetch from network and update cache
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, networkResponse.clone());
            await setCacheTime(request.url, Date.now());
        }
        return networkResponse;
    } catch (error) {
        // Return cached version if network fails
        if (cachedResponse) {
            return cachedResponse;
        }
        throw error;
    }
}

// Network First Strategy
async function networkFirst(request) {
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            // Cache successful responses
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, networkResponse.clone());
            await setCacheTime(request.url, Date.now());
        }
        
        return networkResponse;
    } catch (error) {
        // Fallback to cache
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        throw error;
    }
}

// Stale While Revalidate Strategy
async function staleWhileRevalidate(request) {
    const cachedResponse = await caches.match(request);
    
    // Fetch from network in background
    const networkResponsePromise = fetch(request)
        .then(async (networkResponse) => {
            if (networkResponse.ok) {
                const cache = await caches.open(CACHE_NAME);
                await cache.put(request, networkResponse.clone());
                await setCacheTime(request.url, Date.now());
            }
            return networkResponse;
        })
        .catch((error) => {
            console.warn('Service Worker: Background fetch failed', error);
        });
    
    // Return cached response immediately if available
    if (cachedResponse) {
        return cachedResponse;
    }
    
    // Wait for network response if no cache
    return await networkResponsePromise;
}

// Error handling
async function handleFetchError(request, error) {
    console.error('Service Worker: Request failed', request.url, error);
    
    // Try to return cached version
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
        return cachedResponse;
    }
    
    // Return offline page for navigation requests
    if (request.mode === 'navigate') {
        return await caches.match('/offline.html') || 
               new Response('Offline - Please check your connection', {
                   status: 503,
                   statusText: 'Service Unavailable'
               });
    }
    
    // Return error response
    return new Response('Network Error', {
        status: 408,
        statusText: 'Request Timeout'
    });
}

// Helper functions
function isStaticAsset(url) {
    const staticExtensions = ['.css', '.js', '.html', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2'];
    return staticExtensions.some(ext => url.pathname.endsWith(ext)) ||
           STATIC_CACHE_FILES.includes(url.pathname);
}

function isApiCall(url) {
    return url.pathname.startsWith('/api/') ||
           url.pathname.includes('/api/') ||
           url.hostname !== self.location.hostname;
}

function isDynamicContent(url) {
    return url.searchParams.has('dynamic') ||
           url.pathname.includes('/admin/') ||
           url.pathname.includes('/user/');
}

function isExternalResource(url) {
    return DYNAMIC_CACHE_PATTERNS.some(pattern => pattern.test(url.href)) ||
           url.hostname !== self.location.hostname;
}

// Cache time management
async function setCacheTime(url, time) {
    try {
        const cache = await caches.open(CACHE_NAME + '-metadata');
        await cache.put(url, new Response(JSON.stringify({ cacheTime: time })));
    } catch (error) {
        console.warn('Service Worker: Failed to set cache time', error);
    }
}

async function getCacheTime(url) {
    try {
        const cache = await caches.open(CACHE_NAME + '-metadata');
        const response = await cache.match(url);
        if (response) {
            const data = await response.json();
            return data.cacheTime;
        }
    } catch (error) {
        console.warn('Service Worker: Failed to get cache time', error);
    }
    return null;
}

// Background sync for form submissions
self.addEventListener('sync', (event) => {
    console.log('🔄 Service Worker: Background sync triggered', event.tag);
    
    if (event.tag === 'nexus-form-sync') {
        event.waitUntil(syncPendingForms());
    }
});

async function syncPendingForms() {
    try {
        const pendingForms = await getPendingForms();
        
        for (const formData of pendingForms) {
            try {
                const response = await fetch('/api/forms', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
                
                if (response.ok) {
                    await removePendingForm(formData.id);
                    console.log('✅ Service Worker: Form synced successfully', formData.id);
                }
            } catch (error) {
                console.error('❌ Service Worker: Form sync failed', formData.id, error);
            }
        }
    } catch (error) {
        console.error('❌ Service Worker: Background sync failed', error);
    }
}

async function getPendingForms() {
    // Implementation would depend on how pending forms are stored
    // This is a placeholder for the actual implementation
    return [];
}

async function removePendingForm(formId) {
    // Implementation would depend on how pending forms are stored
    // This is a placeholder for the actual implementation
}

// Push notifications
self.addEventListener('push', (event) => {
    console.log('📱 Service Worker: Push notification received');
    
    const options = {
        body: 'Hai nuove notifiche su NEXSUS',
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'Visualizza',
                icon: '/icon-explore.png'
            },
            {
                action: 'close',
                title: 'Chiudi',
                icon: '/icon-close.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('NEXSUS Platform', options)
    );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
    console.log('🔔 Service Worker: Notification clicked', event.action);
    
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Message handling from main thread
self.addEventListener('message', (event) => {
    console.log('💬 Service Worker: Message received', event.data);
    
    if (event.data && event.data.type) {
        switch (event.data.type) {
            case 'SKIP_WAITING':
                self.skipWaiting();
                break;
                
            case 'GET_VERSION':
                event.ports[0].postMessage({ version: CACHE_NAME });
                break;
                
            case 'CLEAR_CACHE':
                clearAllCaches().then(() => {
                    event.ports[0].postMessage({ success: true });
                });
                break;
                
            case 'CACHE_URLS':
                cacheUrls(event.data.urls).then(() => {
                    event.ports[0].postMessage({ success: true });
                });
                break;
        }
    }
});

async function clearAllCaches() {
    const cacheNames = await caches.keys();
    await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
    );
    console.log('🗑️ Service Worker: All caches cleared');
}

async function cacheUrls(urls) {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(urls);
    console.log('📦 Service Worker: URLs cached', urls);
}

// Periodic background sync (if supported)
self.addEventListener('periodicsync', (event) => {
    console.log('⏰ Service Worker: Periodic sync triggered', event.tag);
    
    if (event.tag === 'nexus-data-sync') {
        event.waitUntil(performPeriodicSync());
    }
});

async function performPeriodicSync() {
    try {
        // Sync user data, notifications, etc.
        console.log('🔄 Service Worker: Performing periodic sync');
        
        // Update cache with fresh content
        const importantUrls = ['/', '/manifest.json'];
        const cache = await caches.open(CACHE_NAME);
        
        for (const url of importantUrls) {
            try {
                const response = await fetch(url);
                if (response.ok) {
                    await cache.put(url, response);
                }
            } catch (error) {
                console.warn('Service Worker: Failed to update cache for', url, error);
            }
        }
        
    } catch (error) {
        console.error('❌ Service Worker: Periodic sync failed', error);
    }
}

// Error reporting
self.addEventListener('error', (event) => {
    console.error('❌ Service Worker: Error occurred', event.error);
    
    // Report error to monitoring service if available
    if (self.registration && self.registration.sync) {
        self.registration.sync.register('error-report');
    }
});

// Unhandled promise rejection
self.addEventListener('unhandledrejection', (event) => {
    console.error('❌ Service Worker: Unhandled promise rejection', event.reason);
    event.preventDefault();
});

console.log('🎯 Service Worker: Loaded and ready');