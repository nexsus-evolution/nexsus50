/* NEXSUS Platform - Hamburger Menu JavaScript */
/* COMANDO 17: MENU HAMBURGER - Vincoli Permanenti */

class HamburgerMenu {
    constructor() {
        this.menuIcon = document.querySelector('.hamburger-icon');
        this.menuContent = document.querySelector('.menu-content');
        this.menuLinks = document.querySelectorAll('.menu-content a');
        this.isOpen = false;
        this.autoCloseTimer = null;
        this.autoCloseDelay = 14000; // VINCOLO PERMANENTE: 14 secondi
        this.timerBar = null;
        
        this.init();
    }
    
    init() {
        if (!this.menuIcon || !this.menuContent) {
            console.warn('Menu elements not found');
            return;
        }
        
        this.setupEventListeners();
        this.createTimerIndicator();
        this.addAccessibilityFeatures();
        this.setupKeyboardNavigation();
    }
    
    setupEventListeners() {
        // Toggle menu on icon click
        this.menuIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle();
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.menuContent.contains(e.target) && !this.menuIcon.contains(e.target)) {
                this.close();
            }
        });
        
        // Handle menu link clicks
        this.menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                this.close();
            });
        });
        
        // Handle escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
        
        // Reset timer on mouse movement over menu
        this.menuContent.addEventListener('mousemove', () => {
            if (this.isOpen) {
                this.resetAutoCloseTimer();
            }
        });
        
        // Reset timer on touch
        this.menuContent.addEventListener('touchstart', () => {
            if (this.isOpen) {
                this.resetAutoCloseTimer();
            }
        });
        
        // Handle focus events
        this.menuContent.addEventListener('focusin', () => {
            if (this.isOpen) {
                this.resetAutoCloseTimer();
            }
        });
    }
    
    createTimerIndicator() {
        const timerContainer = document.createElement('div');
        timerContainer.className = 'menu-timer';
        
        this.timerBar = document.createElement('div');
        this.timerBar.className = 'menu-timer-bar';
        
        timerContainer.appendChild(this.timerBar);
        this.menuContent.appendChild(timerContainer);
    }
    
    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    }
    
    open() {
        if (this.isOpen) return;
        
        this.isOpen = true;
        this.menuIcon.classList.add('active');
        this.menuContent.classList.add('active');
        
        // Set focus to first menu item
        const firstLink = this.menuContent.querySelector('a');
        if (firstLink) {
            setTimeout(() => firstLink.focus(), 100);
        }
        
        // Start auto-close timer
        this.startAutoCloseTimer();
        
        // Add body scroll lock
        document.body.style.overflow = 'hidden';
        
        // Announce to screen readers
        this.announceToScreenReader('Menu opened');
        
        // Trigger custom event
        this.dispatchEvent('menuOpen');
    }
    
    close() {
        if (!this.isOpen) return;
        
        this.isOpen = false;
        this.menuIcon.classList.remove('active');
        this.menuContent.classList.remove('active');
        
        // Clear auto-close timer
        this.clearAutoCloseTimer();
        
        // Remove body scroll lock
        document.body.style.overflow = '';
        
        // Return focus to menu icon
        this.menuIcon.focus();
        
        // Announce to screen readers
        this.announceToScreenReader('Menu closed');
        
        // Trigger custom event
        this.dispatchEvent('menuClose');
    }
    
    startAutoCloseTimer() {
        this.clearAutoCloseTimer();
        
        // Start timer bar animation
        this.timerBar.classList.remove('active');
        this.timerBar.offsetHeight; // Force reflow
        this.timerBar.classList.add('active');
        
        // Set auto-close timer - VINCOLO PERMANENTE: 14 secondi
        this.autoCloseTimer = setTimeout(() => {
            this.close();
            this.announceToScreenReader('Menu automatically closed due to inactivity');
        }, this.autoCloseDelay);
    }
    
    resetAutoCloseTimer() {
        if (this.isOpen) {
            this.startAutoCloseTimer();
        }
    }
    
    clearAutoCloseTimer() {
        if (this.autoCloseTimer) {
            clearTimeout(this.autoCloseTimer);
            this.autoCloseTimer = null;
        }
        
        // Reset timer bar
        this.timerBar.classList.remove('active');
    }
    
    addAccessibilityFeatures() {
        // Make menu icon focusable and add ARIA attributes
        this.menuIcon.setAttribute('tabindex', '0');
        this.menuIcon.setAttribute('role', 'button');
        this.menuIcon.setAttribute('aria-label', 'Toggle navigation menu');
        this.menuIcon.setAttribute('aria-expanded', 'false');
        this.menuIcon.setAttribute('aria-controls', 'menu-content');
        
        // Add ARIA attributes to menu content
        this.menuContent.setAttribute('id', 'menu-content');
        this.menuContent.setAttribute('role', 'navigation');
        this.menuContent.setAttribute('aria-label', 'Main navigation');
        
        // Handle keyboard events on menu icon
        this.menuIcon.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.toggle();
            }
        });
        
        // Update ARIA expanded state
        const updateAriaExpanded = () => {
            this.menuIcon.setAttribute('aria-expanded', this.isOpen.toString());
        };
        
        this.menuIcon.addEventListener('click', updateAriaExpanded);
    }
    
    setupKeyboardNavigation() {
        this.menuContent.addEventListener('keydown', (e) => {
            const focusableElements = this.menuContent.querySelectorAll('a[href]');
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            switch (e.key) {
                case 'Tab':
                    // Trap focus within menu
                    if (e.shiftKey) {
                        if (document.activeElement === firstElement) {
                            e.preventDefault();
                            lastElement.focus();
                        }
                    } else {
                        if (document.activeElement === lastElement) {
                            e.preventDefault();
                            firstElement.focus();
                        }
                    }
                    break;
                    
                case 'ArrowDown':
                    e.preventDefault();
                    this.focusNextItem(focusableElements);
                    break;
                    
                case 'ArrowUp':
                    e.preventDefault();
                    this.focusPreviousItem(focusableElements);
                    break;
                    
                case 'Home':
                    e.preventDefault();
                    firstElement.focus();
                    break;
                    
                case 'End':
                    e.preventDefault();
                    lastElement.focus();
                    break;
            }
        });
    }
    
    focusNextItem(elements) {
        const currentIndex = Array.from(elements).indexOf(document.activeElement);
        const nextIndex = (currentIndex + 1) % elements.length;
        elements[nextIndex].focus();
    }
    
    focusPreviousItem(elements) {
        const currentIndex = Array.from(elements).indexOf(document.activeElement);
        const previousIndex = currentIndex === 0 ? elements.length - 1 : currentIndex - 1;
        elements[previousIndex].focus();
    }
    
    announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.style.cssText = `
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
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }
    
    dispatchEvent(eventName) {
        const event = new CustomEvent(eventName, {
            detail: { menu: this }
        });
        document.dispatchEvent(event);
    }
    
    // Public methods
    forceClose() {
        this.close();
    }
    
    forceOpen() {
        this.open();
    }
    
    setAutoCloseDelay(delay) {
        // Only allow changes with explicit authorization
        console.warn('Auto-close delay is protected by permanent constraints');
        // this.autoCloseDelay = delay; // COMMENTED - VINCOLO PERMANENTE
    }
    
    isMenuOpen() {
        return this.isOpen;
    }
    
    // Performance optimization
    optimizeForDevice() {
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
            // Optimize for mobile
            this.menuContent.style.willChange = 'transform, opacity';
        } else {
            // Desktop optimization
            this.menuContent.style.willChange = 'auto';
        }
    }
    
    // Handle window resize
    handleResize() {
        if (window.innerWidth > 1024 && this.isOpen) {
            // Auto-close menu on large screens if needed
            this.close();
        }
        this.optimizeForDevice();
    }
}

// Menu utility functions
const MenuUtils = {
    // Smooth scroll to section
    scrollToSection(sectionId) {
        const section = document.querySelector(sectionId);
        if (section) {
            const headerOffset = 80;
            const elementPosition = section.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    },
    
    // Update menu active state based on scroll position
    updateActiveMenuItem() {
        const sections = document.querySelectorAll('.section');
        const menuLinks = document.querySelectorAll('.menu-content a');
        
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.getBoundingClientRect().top;
            if (sectionTop <= 100) {
                currentSection = section.getAttribute('id');
            }
        });
        
        menuLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    },
    
    // Validate menu structure
    validateMenu() {
        const requiredSections = [
            'logo', 'talk-record', 'contatti', 'alison-ai', 'community',
            'academy', 'coaching', 'networking', 'collabora', 'feedback',
            'abbonamenti', 'app', 'premi', 'territoriali', 'panel-admin'
        ];
        
        const menuLinks = document.querySelectorAll('.menu-content a');
        const existingLinks = Array.from(menuLinks).map(link => 
            link.getAttribute('href').replace('#', '')
        );
        
        const missingLinks = requiredSections.filter(section => 
            !existingLinks.includes(section)
        );
        
        if (missingLinks.length > 0) {
            console.warn('Missing menu links:', missingLinks);
            return false;
        }
        
        return true;
    }
};

// Global menu functions for HTML onclick events
function toggleMenu() {
    if (window.hamburgerMenu) {
        window.hamburgerMenu.toggle();
    }
}

function closeMenu() {
    if (window.hamburgerMenu) {
        window.hamburgerMenu.close();
    }
}

// Initialize Hamburger Menu
let hamburgerMenu;

document.addEventListener('DOMContentLoaded', () => {
    // Validate menu structure
    if (MenuUtils.validateMenu()) {
        hamburgerMenu = new HamburgerMenu();
        window.hamburgerMenu = hamburgerMenu; // Make globally accessible
        
        // Optimize for current device
        hamburgerMenu.optimizeForDevice();
        
        // Setup scroll-based active menu item updates
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                MenuUtils.updateActiveMenuItem();
            }, 100);
        });
        
        // Handle window resize
        window.addEventListener('resize', () => {
            hamburgerMenu.handleResize();
        });
        
        // Handle smooth scrolling for menu links
        document.querySelectorAll('.menu-content a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                MenuUtils.scrollToSection(targetId);
            });
        });
        
    } else {
        console.error('Menu validation failed. Some menu items may not work correctly.');
    }
});

// Handle page visibility for performance
document.addEventListener('visibilitychange', () => {
    if (hamburgerMenu && document.hidden && hamburgerMenu.isMenuOpen()) {
        hamburgerMenu.close();
    }
});

// Export for external use
window.HamburgerMenu = HamburgerMenu;
window.MenuUtils = MenuUtils;