/* NEXSUS Platform - Logo JavaScript */
/* COMANDO 1: LOGO NEXSUS - Vincoli Permanenti */

class LogoAnimationController {
    constructor() {
        this.logoX = document.querySelector('.logo-x');
        this.logoNexsus = document.querySelector('.logo-nexsus');
        this.mainLogo = document.querySelector('.main-logo');
        this.isAnimating = true;
        this.animationSpeed = {
            waveColors: 3000, // 3s - VINCOLO PERMANENTE
            hola: 4000 // 4s - VINCOLO PERMANENTE
        };
        
        this.init();
    }
    
    init() {
        if (!this.logoX || !this.logoNexsus || !this.mainLogo) {
            console.warn('Logo elements not found');
            return;
        }
        
        this.setupEventListeners();
        this.setupIntersectionObserver();
        this.addAccessibilityFeatures();
        this.optimizeForDevice();
    }
    
    setupEventListeners() {
        // Hover effects
        this.mainLogo.addEventListener('mouseenter', () => {
            this.enhanceAnimation();
        });
        
        this.mainLogo.addEventListener('mouseleave', () => {
            this.normalizeAnimation();
        });
        
        // Click effects
        this.mainLogo.addEventListener('click', () => {
            this.triggerClickEffect();
        });
        
        // Touch events for mobile
        this.mainLogo.addEventListener('touchstart', () => {
            this.enhanceAnimation();
        });
        
        this.mainLogo.addEventListener('touchend', () => {
            this.normalizeAnimation();
        });
        
        // Keyboard accessibility
        this.mainLogo.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.triggerClickEffect();
            }
        });
        
        // Focus events
        this.mainLogo.addEventListener('focus', () => {
            this.enhanceAnimation();
        });
        
        this.mainLogo.addEventListener('blur', () => {
            this.normalizeAnimation();
        });
    }
    
    setupIntersectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.startAnimation();
                } else {
                    this.pauseAnimation();
                }
            });
        }, {
            threshold: 0.1
        });
        
        observer.observe(this.mainLogo);
    }
    
    enhanceAnimation() {
        if (!this.isAnimating) return;
        
        // Speed up animations on hover
        this.logoX.style.animationDuration = '1.5s';
        this.logoNexsus.style.animationDuration = '2s';
        
        // Add enhanced glow effect
        this.mainLogo.style.filter = 'drop-shadow(0 0 20px rgba(50, 255, 50, 0.8))';
        
        // Scale effect
        this.mainLogo.style.transform = 'scale(1.05)';
    }
    
    normalizeAnimation() {
        if (!this.isAnimating) return;
        
        // Reset to normal speeds - VINCOLI PERMANENTI
        this.logoX.style.animationDuration = '3s';
        this.logoNexsus.style.animationDuration = '4s';
        
        // Reset effects
        this.mainLogo.style.filter = '';
        this.mainLogo.style.transform = '';
    }
    
    triggerClickEffect() {
        // Create ripple effect
        this.createRippleEffect();
        
        // Temporary pulse effect
        this.mainLogo.style.animation = 'none';
        this.mainLogo.offsetHeight; // Trigger reflow
        this.mainLogo.style.animation = '';
        
        // Add temporary glow burst
        this.addGlowBurst();
        
        // Scroll to next section smoothly
        const nextSection = document.querySelector('#talk-record');
        if (nextSection) {
            nextSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }
    
    createRippleEffect() {
        const ripple = document.createElement('div');
        ripple.className = 'logo-ripple';
        ripple.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            background: radial-gradient(circle, rgba(50, 255, 50, 0.3) 0%, transparent 70%);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            pointer-events: none;
            z-index: -1;
            animation: logoRipple 0.8s ease-out forwards;
        `;
        
        // Add ripple animation keyframes if not exists
        if (!document.querySelector('#logo-ripple-styles')) {
            const style = document.createElement('style');
            style.id = 'logo-ripple-styles';
            style.textContent = `
                @keyframes logoRipple {
                    0% {
                        width: 0;
                        height: 0;
                        opacity: 1;
                    }
                    100% {
                        width: 300px;
                        height: 300px;
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        this.mainLogo.appendChild(ripple);
        
        // Remove ripple after animation
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 800);
    }
    
    addGlowBurst() {
        const burst = document.createElement('div');
        burst.className = 'logo-glow-burst';
        burst.style.cssText = `
            position: absolute;
            top: -50px;
            left: -50px;
            right: -50px;
            bottom: -50px;
            background: radial-gradient(circle, rgba(50, 255, 50, 0.2) 0%, rgba(0, 255, 255, 0.1) 50%, transparent 100%);
            border-radius: 50%;
            pointer-events: none;
            z-index: -1;
            animation: glowBurst 1s ease-out forwards;
        `;
        
        // Add glow burst animation keyframes if not exists
        if (!document.querySelector('#glow-burst-styles')) {
            const style = document.createElement('style');
            style.id = 'glow-burst-styles';
            style.textContent = `
                @keyframes glowBurst {
                    0% {
                        transform: scale(0);
                        opacity: 1;
                    }
                    50% {
                        transform: scale(1.2);
                        opacity: 0.8;
                    }
                    100% {
                        transform: scale(2);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        this.mainLogo.appendChild(burst);
        
        // Remove burst after animation
        setTimeout(() => {
            if (burst.parentNode) {
                burst.parentNode.removeChild(burst);
            }
        }, 1000);
    }
    
    startAnimation() {
        this.isAnimating = true;
        this.logoX.style.animationPlayState = 'running';
        this.logoNexsus.style.animationPlayState = 'running';
    }
    
    pauseAnimation() {
        // Only pause if user prefers reduced motion
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.isAnimating = false;
            this.logoX.style.animationPlayState = 'paused';
            this.logoNexsus.style.animationPlayState = 'paused';
        }
    }
    
    addAccessibilityFeatures() {
        // Make logo focusable
        this.mainLogo.setAttribute('tabindex', '0');
        this.mainLogo.setAttribute('role', 'button');
        this.mainLogo.setAttribute('aria-label', 'NEXSUS Logo - Click to navigate to next section');
        
        // Add screen reader description
        const srDescription = document.createElement('span');
        srDescription.className = 'sr-only';
        srDescription.textContent = 'NEXSUS Platform Logo with animated X and NEXSUS text';
        srDescription.style.cssText = `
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
        this.mainLogo.appendChild(srDescription);
        
        // Respect reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.logoX.style.animation = 'none';
            this.logoNexsus.style.animation = 'none';
            this.mainLogo.querySelector('::before')?.style.setProperty('animation', 'none');
        }
    }
    
    optimizeForDevice() {
        const isMobile = window.innerWidth <= 768;
        const isLowPowerMode = navigator.hardwareConcurrency <= 2;
        
        if (isMobile || isLowPowerMode) {
            // Reduce animation complexity on mobile/low-power devices
            this.logoX.style.animationDuration = '4s';
            this.logoNexsus.style.animationDuration = '5s';
            
            // Disable some effects
            this.mainLogo.style.willChange = 'auto';
        } else {
            // Full effects on desktop
            this.mainLogo.style.willChange = 'transform, filter';
        }
    }
    
    // Performance monitoring
    monitorPerformance() {
        let frameCount = 0;
        let lastTime = performance.now();
        
        const checkPerformance = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime - lastTime >= 1000) {
                const fps = frameCount;
                frameCount = 0;
                lastTime = currentTime;
                
                // Adjust animations based on performance
                if (fps < 30) {
                    this.logoX.style.animationDuration = '5s';
                    this.logoNexsus.style.animationDuration = '6s';
                } else if (fps > 50) {
                    // Reset to normal - VINCOLI PERMANENTI
                    this.logoX.style.animationDuration = '3s';
                    this.logoNexsus.style.animationDuration = '4s';
                }
            }
            
            if (this.isAnimating) {
                requestAnimationFrame(checkPerformance);
            }
        };
        
        checkPerformance();
    }
    
    // Public methods for external control
    enable() {
        this.isAnimating = true;
        this.startAnimation();
    }
    
    disable() {
        this.isAnimating = false;
        this.pauseAnimation();
    }
    
    reset() {
        this.normalizeAnimation();
        this.mainLogo.style.transform = '';
        this.mainLogo.style.filter = '';
    }
}

// Logo utility functions
const LogoUtils = {
    // Get logo colors - VINCOLI PERMANENTI
    getColors() {
        return {
            primary: '#32ff32',
            secondary: '#00ffff',
            background: '#1a1a2e'
        };
    },
    
    // Validate logo integrity
    validateLogo() {
        const logoX = document.querySelector('.logo-x');
        const logoNexsus = document.querySelector('.logo-nexsus');
        
        if (!logoX || !logoNexsus) {
            console.error('NEXSUS Logo elements missing!');
            return false;
        }
        
        // Check if animations are preserved - VINCOLI PERMANENTI
        const xAnimation = window.getComputedStyle(logoX).animation;
        const nexsusAnimation = window.getComputedStyle(logoNexsus).animation;
        
        if (!xAnimation.includes('waveColors') || !nexsusAnimation.includes('hola')) {
            console.warn('NEXSUS Logo animations may be compromised!');
            return false;
        }
        
        return true;
    },
    
    // Emergency logo restoration
    restoreLogo() {
        const logoX = document.querySelector('.logo-x');
        const logoNexsus = document.querySelector('.logo-nexsus');
        
        if (logoX) {
            logoX.style.animation = 'waveColors 3s ease-in-out infinite';
        }
        
        if (logoNexsus) {
            logoNexsus.style.animation = 'hola 4s ease-in-out infinite';
        }
        
        console.log('NEXSUS Logo restored to original state');
    }
};

// Initialize Logo Controller
let logoController;

document.addEventListener('DOMContentLoaded', () => {
    // Validate logo integrity first
    if (LogoUtils.validateLogo()) {
        logoController = new LogoAnimationController();
        logoController.monitorPerformance();
    } else {
        // Attempt restoration
        LogoUtils.restoreLogo();
        setTimeout(() => {
            logoController = new LogoAnimationController();
        }, 100);
    }
});

// Handle page visibility for performance
document.addEventListener('visibilitychange', () => {
    if (logoController) {
        if (document.hidden) {
            logoController.disable();
        } else {
            logoController.enable();
        }
    }
});

// Export for external use
window.LogoAnimationController = LogoAnimationController;
window.LogoUtils = LogoUtils;