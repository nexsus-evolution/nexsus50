/* NEXSUS Platform - Matrix Animation JavaScript */
/* COMANDO 2: ANIMAZIONE MATRIX - Vincoli Permanenti */

class MatrixAnimation {
    constructor() {
        this.canvas = document.getElementById('matrix-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.characters = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        this.fontSize = 14;
        this.columns = 0;
        this.drops = [];
        this.colors = ['#32ff32', '#00ffff']; // VINCOLI PERMANENTI
        this.speed = 80; // VINCOLO PERMANENTE: 80ms
        this.isRunning = false;
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        this.setupColumns();
        this.start();
        
        // Resize handler
        window.addEventListener('resize', () => {
            this.resizeCanvas();
            this.setupColumns();
        });
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.ctx.font = `${this.fontSize}px 'Courier New', monospace`;
    }
    
    setupColumns() {
        this.columns = Math.floor(this.canvas.width / this.fontSize);
        this.drops = [];
        
        for (let i = 0; i < this.columns; i++) {
            this.drops[i] = {
                y: Math.random() * this.canvas.height,
                speed: Math.random() * 3 + 1,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                opacity: Math.random() * 0.5 + 0.5,
                trail: []
            };
        }
    }
    
    draw() {
        // Semi-transparent black background for trail effect
        this.ctx.fillStyle = 'rgba(10, 10, 10, 0.05)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = 0; i < this.drops.length; i++) {
            const drop = this.drops[i];
            const char = this.characters[Math.floor(Math.random() * this.characters.length)];
            const x = i * this.fontSize;
            
            // Main character
            this.ctx.fillStyle = drop.color;
            this.ctx.globalAlpha = drop.opacity;
            this.ctx.fillText(char, x, drop.y);
            
            // Trail effect
            for (let j = 0; j < drop.trail.length; j++) {
                const trailChar = drop.trail[j];
                const trailOpacity = (drop.trail.length - j) / drop.trail.length * 0.5;
                this.ctx.globalAlpha = trailOpacity;
                this.ctx.fillText(trailChar.char, x, trailChar.y);
            }
            
            // Update trail
            drop.trail.unshift({ char: char, y: drop.y });
            if (drop.trail.length > 10) {
                drop.trail.pop();
            }
            
            // Move drop
            drop.y += drop.speed * this.fontSize;
            
            // Reset drop when it goes off screen
            if (drop.y > this.canvas.height) {
                drop.y = -this.fontSize;
                drop.speed = Math.random() * 3 + 1;
                drop.color = this.colors[Math.floor(Math.random() * this.colors.length)];
                drop.opacity = Math.random() * 0.5 + 0.5;
                drop.trail = [];
            }
            
            // Random character change
            if (Math.random() > 0.98) {
                drop.y = -this.fontSize;
            }
        }
        
        this.ctx.globalAlpha = 1;
    }
    
    animate() {
        if (!this.isRunning) return;
        
        this.draw();
        setTimeout(() => {
            requestAnimationFrame(() => this.animate());
        }, this.speed); // VINCOLO PERMANENTE: 80ms
    }
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    }
    
    stop() {
        this.isRunning = false;
    }
    
    // Performance optimization
    optimizeForDevice() {
        const isMobile = window.innerWidth <= 768;
        if (isMobile) {
            this.fontSize = 12;
            this.speed = 100; // Slightly slower on mobile
        } else {
            this.fontSize = 14;
            this.speed = 80; // VINCOLO PERMANENTE
        }
        this.resizeCanvas();
        this.setupColumns();
    }
}

// Enhanced Matrix with additional effects
class EnhancedMatrix extends MatrixAnimation {
    constructor() {
        super();
        this.glowEffect = true;
        this.particleEffect = true;
        this.particles = [];
        this.setupParticles();
    }
    
    setupParticles() {
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                size: Math.random() * 3 + 1,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                opacity: Math.random() * 0.5 + 0.2
            });
        }
    }
    
    drawParticles() {
        if (!this.particleEffect) return;
        
        for (let particle of this.particles) {
            this.ctx.save();
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
            
            // Update particle position
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Wrap around screen
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;
            
            // Random direction change
            if (Math.random() > 0.99) {
                particle.vx = (Math.random() - 0.5) * 2;
                particle.vy = (Math.random() - 0.5) * 2;
            }
        }
    }
    
    draw() {
        super.draw();
        this.drawParticles();
        
        if (this.glowEffect) {
            this.drawGlow();
        }
    }
    
    drawGlow() {
        // Add subtle glow effect
        this.ctx.save();
        this.ctx.globalCompositeOperation = 'screen';
        this.ctx.globalAlpha = 0.1;
        
        for (let i = 0; i < this.drops.length; i += 5) {
            const drop = this.drops[i];
            const x = i * this.fontSize;
            
            const gradient = this.ctx.createRadialGradient(x, drop.y, 0, x, drop.y, this.fontSize * 2);
            gradient.addColorStop(0, drop.color);
            gradient.addColorStop(1, 'transparent');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(x - this.fontSize, drop.y - this.fontSize, this.fontSize * 2, this.fontSize * 2);
        }
        
        this.ctx.restore();
    }
    
    // Interaction effects
    addInteraction() {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            // Create ripple effect
            this.createRipple(mouseX, mouseY);
        });
        
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            
            // Create explosion effect
            this.createExplosion(clickX, clickY);
        });
    }
    
    createRipple(x, y) {
        // Find nearby drops and affect them
        const columnIndex = Math.floor(x / this.fontSize);
        if (columnIndex >= 0 && columnIndex < this.drops.length) {
            const drop = this.drops[columnIndex];
            drop.speed *= 1.5;
            drop.opacity = 1;
            
            // Affect neighboring drops
            for (let i = -2; i <= 2; i++) {
                const neighborIndex = columnIndex + i;
                if (neighborIndex >= 0 && neighborIndex < this.drops.length) {
                    const neighbor = this.drops[neighborIndex];
                    neighbor.speed *= 1.2;
                    neighbor.opacity = Math.min(1, neighbor.opacity + 0.3);
                }
            }
        }
    }
    
    createExplosion(x, y) {
        // Create temporary particles for explosion effect
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                size: Math.random() * 5 + 2,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                opacity: 1,
                life: 60,
                maxLife: 60
            });
        }
    }
    
    // Performance monitoring
    monitorPerformance() {
        let frameCount = 0;
        let lastTime = performance.now();
        
        const checkFPS = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime - lastTime >= 1000) {
                const fps = frameCount;
                frameCount = 0;
                lastTime = currentTime;
                
                // Adjust quality based on FPS
                if (fps < 30) {
                    this.glowEffect = false;
                    this.particleEffect = false;
                    this.speed = 120; // Slower animation
                } else if (fps > 50) {
                    this.glowEffect = true;
                    this.particleEffect = true;
                    this.speed = 80; // VINCOLO PERMANENTE
                }
            }
            
            if (this.isRunning) {
                requestAnimationFrame(checkFPS);
            }
        };
        
        checkFPS();
    }
}

// Initialize Matrix Animation
let matrixAnimation;

document.addEventListener('DOMContentLoaded', () => {
    // Check if reduced motion is preferred
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
        matrixAnimation = new MatrixAnimation();
        matrixAnimation.speed = 200; // Much slower for accessibility
    } else {
        matrixAnimation = new EnhancedMatrix();
        matrixAnimation.addInteraction();
        matrixAnimation.monitorPerformance();
    }
    
    // Optimize for device
    matrixAnimation.optimizeForDevice();
    
    // Handle visibility change
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            matrixAnimation.stop();
        } else {
            matrixAnimation.start();
        }
    });
    
    // Handle page focus
    window.addEventListener('focus', () => {
        if (!matrixAnimation.isRunning) {
            matrixAnimation.start();
        }
    });
    
    window.addEventListener('blur', () => {
        // Keep running but reduce intensity
        matrixAnimation.glowEffect = false;
        matrixAnimation.particleEffect = false;
    });
});

// Export for potential external use
window.MatrixAnimation = MatrixAnimation;
window.EnhancedMatrix = EnhancedMatrix;