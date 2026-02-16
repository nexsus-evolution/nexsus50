/* NEXSUS Platform - Main JavaScript */
/* Orchestrazione generale di tutti i moduli */

class NexusPlatform {
    constructor() {
        this.version = '1.0.0';
        this.modules = {};
        this.isInitialized = false;
        this.performanceMetrics = {
            loadTime: 0,
            initTime: 0,
            errors: []
        };
        
        this.init();
    }
    
    init() {
        const startTime = performance.now();
        
        console.log('🚀 Inizializzazione NEXSUS Platform v' + this.version);
        
        this.setupErrorHandling();
        this.checkBrowserCompatibility();
        this.initializeModules();
        this.setupGlobalEventListeners();
        this.setupPerformanceMonitoring();
        this.setupAccessibility();
        this.setupPWAFeatures();
        
        const endTime = performance.now();
        this.performanceMetrics.initTime = endTime - startTime;
        
        this.isInitialized = true;
        this.dispatchReadyEvent();
        
        console.log(`✅ NEXSUS Platform inizializzato in ${this.performanceMetrics.initTime.toFixed(2)}ms`);
    }
    
    setupErrorHandling() {
        window.addEventListener('error', (e) => {
            this.handleError('JavaScript Error', e.error, e.filename, e.lineno);
        });
        
        window.addEventListener('unhandledrejection', (e) => {
            this.handleError('Unhandled Promise Rejection', e.reason);
        });
        
        // Custom error handler for NEXSUS modules
        window.nexusError = (module, error, context) => {
            this.handleError(`NEXSUS ${module}`, error, context);
        };
    }
    
    handleError(type, error, context, line) {
        const errorInfo = {
            type: type,
            message: error?.message || error,
            stack: error?.stack,
            context: context,
            line: line,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent
        };
        
        this.performanceMetrics.errors.push(errorInfo);
        
        // Log to console in development
        if (this.isDevelopment()) {
            console.error('NEXSUS Error:', errorInfo);
        }
        
        // Send to monitoring service in production
        if (this.isProduction()) {
            this.sendErrorToMonitoring(errorInfo);
        }
        
        // Show user-friendly message for critical errors
        if (this.isCriticalError(error)) {
            this.showCriticalErrorMessage();
        }
    }
    
    checkBrowserCompatibility() {
        const requiredFeatures = [
            'Promise',
            'fetch',
            'localStorage',
            'addEventListener',
            'querySelector',
            'classList'
        ];
        
        const missingFeatures = requiredFeatures.filter(feature => {
            return !this.hasFeature(feature);
        });
        
        if (missingFeatures.length > 0) {
            this.showBrowserCompatibilityWarning(missingFeatures);
        }
        
        // Check for modern features
        this.modernFeatures = {
            intersectionObserver: 'IntersectionObserver' in window,
            webGL: this.hasWebGL(),
            serviceWorker: 'serviceWorker' in navigator,
            webAssembly: 'WebAssembly' in window,
            es6Modules: this.hasES6Modules()
        };
    }
    
    hasFeature(feature) {
        switch (feature) {
            case 'Promise':
                return typeof Promise !== 'undefined';
            case 'fetch':
                return typeof fetch !== 'undefined';
            case 'localStorage':
                return typeof Storage !== 'undefined';
            default:
                return feature in window;
        }
    }
    
    hasWebGL() {
        try {
            const canvas = document.createElement('canvas');
            return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
        } catch (e) {
            return false;
        }
    }
    
    hasES6Modules() {
        const script = document.createElement('script');
        return 'noModule' in script;
    }
    
    initializeModules() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.loadModules();
            });
        } else {
            this.loadModules();
        }
    }
    
    loadModules() {
        const moduleLoadPromises = [];
        
        // Matrix Animation (highest priority)
        if (window.MatrixAnimation) {
            moduleLoadPromises.push(this.initModule('matrix', window.MatrixAnimation));
        }
        
        // Logo Animation
        if (window.LogoAnimationController) {
            moduleLoadPromises.push(this.initModule('logo', window.LogoAnimationController));
        }
        
        // Hamburger Menu
        if (window.HamburgerMenu) {
            moduleLoadPromises.push(this.initModule('menu', window.HamburgerMenu));
        }
        
        // Sections Manager
        if (window.SectionsManager) {
            moduleLoadPromises.push(this.initModule('sections', window.SectionsManager));
        }
        
        // Forms Manager
        if (window.FormsManager) {
            moduleLoadPromises.push(this.initModule('forms', window.FormsManager));
        }
        
        // Admin Panel
        if (window.AdminPanel) {
            moduleLoadPromises.push(this.initModule('admin', window.AdminPanel));
        }
        
        // Wait for all modules to load
        Promise.allSettled(moduleLoadPromises).then(results => {
            this.handleModuleLoadResults(results);
        });
    }
    
    initModule(name, ModuleClass) {
        return new Promise((resolve, reject) => {
            try {
                const startTime = performance.now();
                
                // Check if module is already initialized
                if (this.modules[name]) {
                    resolve({ name, status: 'already_loaded' });
                    return;
                }
                
                // Initialize module
                const moduleInstance = new ModuleClass();
                this.modules[name] = moduleInstance;
                
                const endTime = performance.now();
                const loadTime = endTime - startTime;
                
                console.log(`✅ Modulo ${name} caricato in ${loadTime.toFixed(2)}ms`);
                
                resolve({ 
                    name, 
                    status: 'loaded', 
                    loadTime,
                    instance: moduleInstance 
                });
                
            } catch (error) {
                console.error(`❌ Errore caricamento modulo ${name}:`, error);
                reject({ name, status: 'error', error });
            }
        });
    }
    
    handleModuleLoadResults(results) {
        const loaded = results.filter(r => r.status === 'fulfilled').length;
        const failed = results.filter(r => r.status === 'rejected').length;
        
        console.log(`📊 Moduli caricati: ${loaded}/${results.length} (${failed} errori)`);
        
        // Handle failed modules
        results.forEach(result => {
            if (result.status === 'rejected') {
                this.handleModuleLoadError(result.reason);
            }
        });
        
        // Initialize cross-module communications
        this.setupModuleCommunication();
    }
    
    setupModuleCommunication() {
        // Setup event bus for module communication
        this.eventBus = new EventTarget();
        
        // Make event bus available to all modules
        window.nexusEventBus = this.eventBus;
        
        // Setup common module interactions
        this.setupMenuSectionIntegration();
        this.setupFormAdminIntegration();
        this.setupNotificationSystem();
    }
    
    setupMenuSectionIntegration() {
        // Integrate menu with sections for smooth scrolling
        document.addEventListener('menuItemClick', (e) => {
            const sectionId = e.detail.sectionId;
            const section = document.querySelector(sectionId);
            
            if (section) {
                this.smoothScrollToSection(section);
            }
        });
    }
    
    setupFormAdminIntegration() {
        // Forward form submissions to admin panel
        document.addEventListener('nexusNotification', (e) => {
            if (this.modules.admin) {
                // Admin panel will handle the notification
                console.log('Notifica inviata al panel admin:', e.detail.type);
            }
        });
    }
    
    setupNotificationSystem() {
        // Global notification system
        window.nexusNotify = (message, type = 'info', duration = 4000) => {
            if (this.modules.sections) {
                this.modules.sections.showNotification(message, type);
            } else {
                this.fallbackNotification(message, type, duration);
            }
        };
    }
    
    setupGlobalEventListeners() {
        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });
        
        // Handle window resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.handleWindowResize();
            }, 250);
        });
        
        // Handle online/offline status
        window.addEventListener('online', () => {
            this.handleConnectionChange(true);
        });
        
        window.addEventListener('offline', () => {
            this.handleConnectionChange(false);
        });
        
        // Handle beforeunload for cleanup
        window.addEventListener('beforeunload', () => {
            this.cleanup();
        });
    }
    
    setupPerformanceMonitoring() {
        // Monitor Core Web Vitals
        this.observeWebVitals();
        
        // Monitor resource loading
        this.observeResourceTiming();
        
        // Monitor long tasks
        this.observeLongTasks();
        
        // Setup periodic performance reports
        setInterval(() => {
            this.reportPerformanceMetrics();
        }, 60000); // Every minute
    }
    
    observeWebVitals() {
        // Largest Contentful Paint
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    const lastEntry = entries[entries.length - 1];
                    this.performanceMetrics.lcp = lastEntry.startTime;
                });
                observer.observe({ entryTypes: ['largest-contentful-paint'] });
            } catch (e) {
                console.warn('LCP monitoring not supported');
            }
        }
        
        // First Input Delay
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach(entry => {
                        this.performanceMetrics.fid = entry.processingStart - entry.startTime;
                    });
                });
                observer.observe({ entryTypes: ['first-input'] });
            } catch (e) {
                console.warn('FID monitoring not supported');
            }
        }
    }
    
    observeResourceTiming() {
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach(entry => {
                        if (entry.duration > 1000) { // Resources taking > 1s
                            console.warn(`Slow resource: ${entry.name} (${entry.duration.toFixed(2)}ms)`);
                        }
                    });
                });
                observer.observe({ entryTypes: ['resource'] });
            } catch (e) {
                console.warn('Resource timing monitoring not supported');
            }
        }
    }
    
    observeLongTasks() {
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach(entry => {
                        console.warn(`Long task detected: ${entry.duration.toFixed(2)}ms`);
                        this.performanceMetrics.longTasks = (this.performanceMetrics.longTasks || 0) + 1;
                    });
                });
                observer.observe({ entryTypes: ['longtask'] });
            } catch (e) {
                console.warn('Long task monitoring not supported');
            }
        }
    }
    
    setupAccessibility() {
        // Add skip links
        this.addSkipLinks();
        
        // Setup focus management
        this.setupFocusManagement();
        
        // Setup ARIA live regions
        this.setupLiveRegions();
        
        // Handle reduced motion preference
        this.handleReducedMotion();
        
        // Setup keyboard navigation
        this.setupKeyboardNavigation();
    }
    
    addSkipLinks() {
        const skipLinks = document.createElement('div');
        skipLinks.className = 'skip-links';
        skipLinks.innerHTML = `
            <a href="#main-content" class="skip-link">Vai al contenuto principale</a>
            <a href="#navigation" class="skip-link">Vai alla navigazione</a>
        `;
        skipLinks.style.cssText = `
            position: absolute;
            top: -100px;
            left: 0;
            z-index: 10000;
        `;
        
        const skipLinkStyle = `
            .skip-link {
                position: absolute;
                top: -100px;
                left: 0;
                background: #32ff32;
                color: #1a1a2e;
                padding: 10px 20px;
                text-decoration: none;
                font-weight: bold;
                border-radius: 0 0 5px 0;
                transition: top 0.3s ease;
            }
            .skip-link:focus {
                top: 0;
            }
        `;
        
        const style = document.createElement('style');
        style.textContent = skipLinkStyle;
        document.head.appendChild(style);
        
        document.body.insertBefore(skipLinks, document.body.firstChild);
    }
    
    setupFocusManagement() {
        // Track focus for better UX
        let focusedByMouse = false;
        
        document.addEventListener('mousedown', () => {
            focusedByMouse = true;
        });
        
        document.addEventListener('keydown', () => {
            focusedByMouse = false;
        });
        
        document.addEventListener('focusin', (e) => {
            if (!focusedByMouse) {
                e.target.classList.add('keyboard-focused');
            }
        });
        
        document.addEventListener('focusout', (e) => {
            e.target.classList.remove('keyboard-focused');
        });
    }
    
    setupLiveRegions() {
        // Create ARIA live region for announcements
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        liveRegion.id = 'nexus-live-region';
        liveRegion.style.cssText = `
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        `;
        
        document.body.appendChild(liveRegion);
        
        // Global function to announce to screen readers
        window.nexusAnnounce = (message) => {
            liveRegion.textContent = message;
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        };
    }
    
    handleReducedMotion() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        const handleMotionPreference = (e) => {
            if (e.matches) {
                document.body.classList.add('reduce-motion');
                // Disable or reduce animations
                Object.values(this.modules).forEach(module => {
                    if (module.reduceMotion) {
                        module.reduceMotion();
                    }
                });
            } else {
                document.body.classList.remove('reduce-motion');
            }
        };
        
        prefersReducedMotion.addListener(handleMotionPreference);
        handleMotionPreference(prefersReducedMotion);
    }
    
    setupKeyboardNavigation() {
        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Alt + M: Toggle menu
            if (e.altKey && e.key === 'm') {
                e.preventDefault();
                if (this.modules.menu) {
                    this.modules.menu.toggle();
                }
            }
            
            // Alt + S: Focus search/chat
            if (e.altKey && e.key === 's') {
                e.preventDefault();
                const chatInput = document.getElementById('chat-input');
                if (chatInput) {
                    chatInput.focus();
                }
            }
            
            // Escape: Close modals/menus
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }
    
    setupPWAFeatures() {
        // Register service worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('✅ Service Worker registrato:', registration.scope);
                })
                .catch(error => {
                    console.log('❌ Service Worker registration fallita:', error);
                });
        }
        
        // Handle app install prompt
        let deferredPrompt;
        
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            this.showInstallPrompt();
        });
        
        window.addEventListener('appinstalled', () => {
            console.log('✅ NEXSUS App installata');
            this.hideInstallPrompt();
        });
    }
    
    showInstallPrompt() {
        // Create install prompt
        const installPrompt = document.createElement('div');
        installPrompt.id = 'install-prompt';
        installPrompt.innerHTML = `
            <div class="install-prompt-content">
                <h3>Installa NEXSUS App</h3>
                <p>Installa l'app per un accesso più veloce e funzionalità offline</p>
                <button id="install-button">Installa</button>
                <button id="dismiss-install">Non ora</button>
            </div>
        `;
        installPrompt.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            right: 20px;
            background: rgba(26, 26, 46, 0.95);
            border: 2px solid #32ff32;
            border-radius: 15px;
            padding: 20px;
            z-index: 10000;
            backdrop-filter: blur(10px);
            animation: slideUp 0.3s ease-out;
        `;
        
        document.body.appendChild(installPrompt);
        
        // Handle install button click
        document.getElementById('install-button').addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                console.log(`Install prompt outcome: ${outcome}`);
                deferredPrompt = null;
            }
            this.hideInstallPrompt();
        });
        
        // Handle dismiss button
        document.getElementById('dismiss-install').addEventListener('click', () => {
            this.hideInstallPrompt();
        });
    }
    
    hideInstallPrompt() {
        const prompt = document.getElementById('install-prompt');
        if (prompt) {
            prompt.remove();
        }
    }
    
    // Event Handlers
    handleVisibilityChange() {
        if (document.hidden) {
            // Page is hidden - pause non-essential operations
            Object.values(this.modules).forEach(module => {
                if (module.pause) {
                    module.pause();
                }
            });
        } else {
            // Page is visible - resume operations
            Object.values(this.modules).forEach(module => {
                if (module.resume) {
                    module.resume();
                }
            });
        }
    }
    
    handleWindowResize() {
        // Notify modules of resize
        Object.values(this.modules).forEach(module => {
            if (module.handleResize) {
                module.handleResize();
            }
        });
        
        // Update performance metrics
        this.performanceMetrics.viewportSize = {
            width: window.innerWidth,
            height: window.innerHeight
        };
    }
    
    handleConnectionChange(isOnline) {
        if (isOnline) {
            window.nexusNotify('Connessione ripristinata', 'success');
            // Sync any pending data
            this.syncPendingData();
        } else {
            window.nexusNotify('Connessione persa - Modalità offline attiva', 'warning');
        }
        
        // Update modules
        Object.values(this.modules).forEach(module => {
            if (module.setOnlineStatus) {
                module.setOnlineStatus(isOnline);
            }
        });
    }
    
    // Utility Methods
    smoothScrollToSection(section) {
        const headerOffset = 80;
        const elementPosition = section.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        
        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }
    
    closeAllModals() {
        // Close menu
        if (this.modules.menu && this.modules.menu.isMenuOpen()) {
            this.modules.menu.close();
        }
        
        // Close any other modals
        document.querySelectorAll('.modal, .popup, .overlay').forEach(modal => {
            if (modal.style.display !== 'none') {
                modal.style.display = 'none';
            }
        });
    }
    
    fallbackNotification(message, type, duration) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ff6b6b' : type === 'success' ? '#32ff32' : '#00ffff'};
            color: ${type === 'success' ? '#1a1a2e' : '#ffffff'};
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, duration);
    }
    
    syncPendingData() {
        // Sync any data that was stored offline
        const pendingData = localStorage.getItem('nexus_pending_sync');
        if (pendingData) {
            try {
                const data = JSON.parse(pendingData);
                // Process pending data
                console.log('Syncing pending data:', data);
                localStorage.removeItem('nexus_pending_sync');
            } catch (e) {
                console.error('Error syncing pending data:', e);
            }
        }
    }
    
    reportPerformanceMetrics() {
        if (this.isDevelopment()) {
            console.log('📊 Performance Metrics:', this.performanceMetrics);
        }
        
        // Send to analytics in production
        if (this.isProduction()) {
            this.sendMetricsToAnalytics();
        }
    }
    
    sendMetricsToAnalytics() {
        // Implementation for sending metrics to analytics service
        // This would be implemented based on the chosen analytics provider
    }
    
    sendErrorToMonitoring(errorInfo) {
        // Implementation for sending errors to monitoring service
        // This would be implemented based on the chosen error monitoring service
    }
    
    showCriticalErrorMessage() {
        const errorMessage = document.createElement('div');
        errorMessage.innerHTML = `
            <h3>Si è verificato un errore</h3>
            <p>Stiamo lavorando per risolvere il problema. Ricarica la pagina per continuare.</p>
            <button onclick="window.location.reload()">Ricarica Pagina</button>
        `;
        errorMessage.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(26, 26, 46, 0.95);
            border: 2px solid #ff6b6b;
            border-radius: 15px;
            padding: 30px;
            z-index: 10000;
            text-align: center;
            backdrop-filter: blur(10px);
        `;
        
        document.body.appendChild(errorMessage);
    }
    
    showBrowserCompatibilityWarning(missingFeatures) {
        const warning = document.createElement('div');
        warning.innerHTML = `
            <h3>Browser non completamente supportato</h3>
            <p>Alcune funzionalità potrebbero non funzionare correttamente.</p>
            <p>Funzionalità mancanti: ${missingFeatures.join(', ')}</p>
            <p>Ti consigliamo di aggiornare il browser per la migliore esperienza.</p>
            <button onclick="this.parentNode.remove()">Continua comunque</button>
        `;
        warning.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: rgba(255, 107, 53, 0.95);
            color: #ffffff;
            padding: 20px;
            z-index: 10000;
            text-align: center;
        `;
        
        document.body.appendChild(warning);
    }
    
    isCriticalError(error) {
        const criticalErrors = [
            'ChunkLoadError',
            'TypeError: Cannot read property',
            'ReferenceError',
            'SyntaxError'
        ];
        
        return criticalErrors.some(criticalError => 
            error?.message?.includes(criticalError) || 
            error?.toString()?.includes(criticalError)
        );
    }
    
    isDevelopment() {
        return window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1' ||
               window.location.hostname.includes('github.io');
    }
    
    isProduction() {
        return !this.isDevelopment();
    }
    
    dispatchReadyEvent() {
        const readyEvent = new CustomEvent('nexusReady', {
            detail: {
                version: this.version,
                modules: Object.keys(this.modules),
                performanceMetrics: this.performanceMetrics
            }
        });
        
        document.dispatchEvent(readyEvent);
    }
    
    cleanup() {
        // Cleanup before page unload
        Object.values(this.modules).forEach(module => {
            if (module.cleanup) {
                module.cleanup();
            }
        });
        
        // Clear timers and observers
        if (this.performanceReportInterval) {
            clearInterval(this.performanceReportInterval);
        }
    }
    
    // Public API
    getModule(name) {
        return this.modules[name];
    }
    
    getPerformanceMetrics() {
        return { ...this.performanceMetrics };
    }
    
    getVersion() {
        return this.version;
    }
    
    isReady() {
        return this.isInitialized;
    }
}

// Initialize NEXSUS Platform
const nexusPlatform = new NexusPlatform();

// Make platform globally accessible
window.nexusPlatform = nexusPlatform;

// Add CSS animations for notifications and UI elements
const globalStyles = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideUp {
        from {
            transform: translateY(100%);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    
    .keyboard-focused {
        outline: 2px solid #32ff32 !important;
        outline-offset: 2px !important;
    }
    
    .reduce-motion * {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
    }
    
    #install-prompt .install-prompt-content {
        text-align: center;
    }
    
    #install-prompt h3 {
        color: #32ff32;
        margin-bottom: 10px;
    }
    
    #install-prompt p {
        color: #e0e0e0;
        margin-bottom: 20px;
    }
    
    #install-prompt button {
        margin: 0 10px;
        padding: 10px 20px;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        font-weight: bold;
    }
    
    #install-button {
        background: linear-gradient(45deg, #32ff32, #00ffff);
        color: #1a1a2e;
    }
    
    #dismiss-install {
        background: rgba(255, 255, 255, 0.1);
        color: #ffffff;
    }
`;

// Add global styles
const styleSheet = document.createElement('style');
styleSheet.textContent = globalStyles;
document.head.appendChild(styleSheet);

// Export for external use
window.NexusPlatform = NexusPlatform;

// Console welcome message
console.log(`
🌟 NEXSUS Platform v${nexusPlatform.getVersion()}
🚀 Piattaforma per crescita professionale e personale
💻 Sviluppato con tecnologie moderne
🔒 Sicuro e ottimizzato per le performance

Comandi disponibili:
- nexusPlatform.getModule('nome') - Accedi ai moduli
- nexusPlatform.getPerformanceMetrics() - Metriche performance
- nexusNotify('messaggio', 'tipo') - Mostra notifiche
- nexusAnnounce('messaggio') - Annunci per screen reader

Per supporto: evolutionacademy2026@virgilio.it
`);