/* NEXSUS Platform - Sections JavaScript */
/* Gestione di tutte le sezioni dei comandi 3-15 */

class SectionsManager {
    constructor() {
        this.currentStage = null;
        this.cartTotal = 0;
        this.chatMessages = [];
        this.adminCredentials = {
            password: 'EVOLUTIONnexsusTEAM2026@', // VINCOLO PERMANENTE
            verification: 'ALISON AI' // VINCOLO PERMANENTE
        };
        
        this.init();
    }
    
    init() {
        this.setupTalkRecord();
        this.setupContacts();
        this.setupAlisonAI();
        this.setupForms();
        this.setupSubscriptions();
        this.setupFeedback();
        this.setupPrizes();
        this.setupApp();
        this.setupCollaboration();
        this.setupTerritoriali();
        this.addEventListeners();
    }
    
    // COMANDO 3: Talk Record NEXSUS
    setupTalkRecord() {
        const adminNameInput = document.getElementById('admin-name');
        const uploadArea = document.getElementById('upload-area');
        const mediaUpload = document.getElementById('media-upload');
        const uploadPreview = document.getElementById('upload-preview');
        
        if (adminNameInput) {
            adminNameInput.addEventListener('input', (e) => {
                if (e.target.value === 'ALISON AI') { // VINCOLO PERMANENTE
                    uploadArea.style.display = 'block';
                    this.showSuccessMessage(adminNameInput, 'Accesso autorizzato');
                } else {
                    uploadArea.style.display = 'none';
                    if (e.target.value.length > 0) {
                        this.showErrorMessage(adminNameInput, 'Nome AI non riconosciuto');
                    }
                }
            });
        }
        
        if (mediaUpload) {
            mediaUpload.addEventListener('change', (e) => {
                this.handleMediaUpload(e.target.files, uploadPreview, 15);
            });
        }
    }
    
    // COMANDO 4: Contatti e Social Network
    setupContacts() {
        // Contact buttons are handled by individual functions
        // defined globally for HTML onclick events
    }
    
    // COMANDO 5: Assistente ALISON AI
    setupAlisonAI() {
        const aiAdminInput = document.getElementById('ai-admin-name');
        const aiUploadArea = document.getElementById('ai-upload-area');
        const chatInput = document.getElementById('chat-input');
        const chatMessages = document.getElementById('chat-messages');
        
        if (aiAdminInput) {
            aiAdminInput.addEventListener('input', (e) => {
                if (e.target.value === 'ALISON AI') { // VINCOLO PERMANENTE
                    aiUploadArea.style.display = 'block';
                    this.showSuccessMessage(aiAdminInput, 'Accesso AI autorizzato');
                } else {
                    aiUploadArea.style.display = 'none';
                }
            });
        }
        
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });
        }
        
        // Initialize with welcome message
        if (chatMessages) {
            this.addChatMessage('ALISON AI', 'Ciao! Sono ALISON AI, il tuo assistente NEXSUS. Come posso aiutarti oggi?', 'ai');
        }
    }
    
    // Setup Forms (Community, Academy, Coaching, Networking)
    setupForms() {
        const forms = [
            'community-form',
            'academy-form', 
            'coaching-form',
            'networking-form',
            'territoriali-form'
        ];
        
        forms.forEach(formId => {
            const form = document.getElementById(formId);
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleFormSubmission(form, formId);
                });
            }
        });
        
        // Character counter for feedback
        const feedbackTextarea = document.querySelector('textarea[name="note"]');
        const charCounter = document.getElementById('char-count');
        
        if (feedbackTextarea && charCounter) {
            feedbackTextarea.addEventListener('input', (e) => {
                const count = e.target.value.length;
                charCounter.textContent = count;
                
                if (count > 450) {
                    charCounter.style.color = '#ff6b6b';
                } else if (count > 400) {
                    charCounter.style.color = '#ffa726';
                } else {
                    charCounter.style.color = '#b0b0b0';
                }
            });
        }
    }
    
    // COMANDO 12: Subscriptions
    setupSubscriptions() {
        const cart = document.getElementById('cart');
        const cartContent = document.getElementById('cart-content');
        
        // Stage prices - VINCOLI PERMANENTI
        this.stagePrices = {
            basic: 69,
            premium: 149,
            elite: 199,
            elegance: 249
        };
    }
    
    // COMANDO 11: Feedback
    setupFeedback() {
        const feedbackForm = document.getElementById('feedback-form');
        if (feedbackForm) {
            feedbackForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFeedbackSubmission(feedbackForm);
            });
        }
    }
    
    // COMANDO 14: Prizes
    setupPrizes() {
        // Prize buttons handled by global functions
    }
    
    // COMANDO 13: App
    setupApp() {
        // App button handled by global function
    }
    
    // COMANDO 10: Collaboration
    setupCollaboration() {
        const candidaturaForm = document.getElementById('candidatura-form-element');
        if (candidaturaForm) {
            candidaturaForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleCandidaturaSubmission(candidaturaForm);
            });
        }
    }
    
    // COMANDO 15: Territoriali
    setupTerritoriali() {
        // Form already handled in setupForms
    }
    
    addEventListeners() {
        // Global event listeners for dynamic content
        document.addEventListener('click', (e) => {
            // Handle dynamic button clicks
            if (e.target.matches('.story-btn')) {
                this.handleStoryButton(e.target);
            }
        });
    }
    
    // Utility Methods
    handleMediaUpload(files, previewContainer, maxFiles = 15) {
        if (!files || !previewContainer) return;
        
        if (files.length > maxFiles) {
            this.showNotification(`Massimo ${maxFiles} file consentiti`, 'error');
            return;
        }
        
        previewContainer.innerHTML = '';
        
        Array.from(files).forEach((file, index) => {
            const preview = document.createElement('div');
            preview.className = 'media-preview-item';
            
            if (file.type.startsWith('image/')) {
                const img = document.createElement('img');
                img.src = URL.createObjectURL(file);
                img.style.cssText = 'width: 100px; height: 100px; object-fit: cover; border-radius: 8px;';
                preview.appendChild(img);
            } else if (file.type.startsWith('video/')) {
                const video = document.createElement('video');
                video.src = URL.createObjectURL(file);
                video.style.cssText = 'width: 100px; height: 100px; object-fit: cover; border-radius: 8px;';
                video.controls = true;
                preview.appendChild(video);
            }
            
            const fileName = document.createElement('p');
            fileName.textContent = file.name;
            fileName.style.cssText = 'font-size: 0.8rem; margin-top: 5px; word-break: break-all;';
            preview.appendChild(fileName);
            
            previewContainer.appendChild(preview);
        });
    }
    
    handleFormSubmission(form, formType) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Validate required fields
        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                this.showErrorMessage(field, 'Campo obbligatorio');
                isValid = false;
            } else {
                this.clearErrorMessage(field);
            }
        });
        
        if (!isValid) {
            this.showNotification('Compila tutti i campi obbligatori', 'error');
            return;
        }
        
        // Simulate form submission
        this.showLoadingState(form);
        
        setTimeout(() => {
            this.hideLoadingState(form);
            this.showNotification('Registrazione completata con successo!', 'success');
            form.reset();
            
            // Send to admin panel (simulated)
            this.sendToAdminPanel(formType, data);
        }, 2000);
    }
    
    handleFeedbackSubmission(form) {
        const formData = new FormData(form);
        const email = formData.get('email');
        const note = formData.get('note');
        
        if (!email || !note) {
            this.showNotification('Email e feedback sono obbligatori', 'error');
            return;
        }
        
        if (note.length > 500) {
            this.showNotification('Il feedback non può superare i 500 caratteri', 'error');
            return;
        }
        
        this.showLoadingState(form);
        
        setTimeout(() => {
            this.hideLoadingState(form);
            this.showNotification('Feedback inviato con successo!', 'success');
            form.reset();
            document.getElementById('char-count').textContent = '0';
        }, 1500);
    }
    
    handleCandidaturaSubmission(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        this.showLoadingState(form);
        
        setTimeout(() => {
            this.hideLoadingState(form);
            this.showNotification('Candidatura inviata con successo!', 'success');
            form.reset();
            document.getElementById('candidatura-form').style.display = 'none';
        }, 2000);
    }
    
    addChatMessage(sender, message, type = 'user') {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${type}`;
        messageDiv.style.cssText = `
            margin-bottom: 15px;
            padding: 10px 15px;
            border-radius: 15px;
            max-width: 80%;
            ${type === 'ai' ? 'background: rgba(50, 255, 50, 0.1); margin-right: auto;' : 'background: rgba(0, 255, 255, 0.1); margin-left: auto;'}
        `;
        
        const senderSpan = document.createElement('strong');
        senderSpan.textContent = sender + ': ';
        senderSpan.style.color = type === 'ai' ? '#32ff32' : '#00ffff';
        
        const messageSpan = document.createElement('span');
        messageSpan.textContent = message;
        
        messageDiv.appendChild(senderSpan);
        messageDiv.appendChild(messageSpan);
        chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        this.chatMessages.push({ sender, message, type, timestamp: new Date() });
    }
    
    sendToAdminPanel(type, data) {
        // Simulate sending data to admin panel
        const notification = {
            type: type,
            data: data,
            timestamp: new Date(),
            id: Date.now()
        };
        
        // Store in localStorage for admin panel
        const notifications = JSON.parse(localStorage.getItem('nexsus_notifications') || '[]');
        notifications.unshift(notification);
        localStorage.setItem('nexsus_notifications', JSON.stringify(notifications.slice(0, 100)));
        
        // Trigger real-time notification event
        document.dispatchEvent(new CustomEvent('nexsusNotification', { detail: notification }));
    }
    
    showLoadingState(element) {
        element.classList.add('loading');
        const submitBtn = element.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Invio in corso...';
        }
    }
    
    hideLoadingState(element) {
        element.classList.remove('loading');
        const submitBtn = element.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = submitBtn.getAttribute('data-original-text') || 'Invia';
        }
    }
    
    showErrorMessage(field, message) {
        this.clearErrorMessage(field);
        field.classList.add('error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        field.parentNode.insertBefore(errorDiv, field.nextSibling);
    }
    
    clearErrorMessage(field) {
        field.classList.remove('error');
        const errorMsg = field.parentNode.querySelector('.error-message');
        if (errorMsg) {
            errorMsg.remove();
        }
    }
    
    showSuccessMessage(field, message) {
        this.clearErrorMessage(field);
        field.classList.add('success');
        
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.textContent = message;
        field.parentNode.insertBefore(successDiv, field.nextSibling);
        
        setTimeout(() => {
            field.classList.remove('success');
            successDiv.remove();
        }, 3000);
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? 'rgba(255, 107, 107, 0.9)' : type === 'success' ? 'rgba(50, 255, 50, 0.9)' : 'rgba(0, 255, 255, 0.9)'};
            color: #ffffff;
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 10000;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
            word-wrap: break-word;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }
}

// Global functions for HTML onclick events

// COMANDO 3: Story functions
function showStoryPart2() {
    document.getElementById('story-part-1').style.display = 'none';
    document.getElementById('story-part-2').style.display = 'block';
}

function hideStoryPart2() {
    document.getElementById('story-part-1').style.display = 'block';
    document.getElementById('story-part-2').style.display = 'none';
}

// COMANDO 4: Contact functions
function openEmail() {
    window.open('mailto:evolutionacademy2026@virgilio.it', '_blank');
}

function openWhatsApp() {
    window.open('https://wa.me/393474429091', '_blank');
}

function openSegreteria() {
    window.open('tel:+393474429091', '_blank');
}

function openFacebook() {
    window.open('https://facebook.com/nexsus', '_blank');
}

function openInstagram() {
    window.open('https://instagram.com/nexsus', '_blank');
}

function openTikTok() {
    window.open('https://tiktok.com/@nexsus', '_blank');
}

function openYouTube() {
    window.open('https://youtube.com/@nexsus', '_blank');
}

function openSupport() {
    window.open('mailto:evolutionacademy2026@virgilio.it?subject=Supporto NEXSUS', '_blank');
}

function openFAQ() {
    document.querySelector('#alison-ai').scrollIntoView({ behavior: 'smooth' });
}

function openGuide() {
    document.querySelector('#talk-record').scrollIntoView({ behavior: 'smooth' });
}

// COMANDO 5: AI functions
function alisonRisponde() {
    const responses = [
        "Ciao! Sono qui per aiutarti con qualsiasi domanda su NEXSUS.",
        "NEXSUS offre Community, Academy, Coaching e Networking per la tua crescita.",
        "Puoi iscriverti ai nostri corsi attraverso la sezione Academy.",
        "Il nostro coaching ti aiuta a capire chi sei e quanto vali.",
        "La Community NEXSUS è un team di aiuto di gruppo.",
        "Hai domande sui nostri abbonamenti? Posso spiegarti le differenze tra i piani."
    ];
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    if (window.sectionsManager) {
        window.sectionsManager.addChatMessage('ALISON AI', randomResponse, 'ai');
    }
}

function sendMessage() {
    const chatInput = document.getElementById('chat-input');
    if (!chatInput || !chatInput.value.trim()) return;
    
    const message = chatInput.value.trim();
    chatInput.value = '';
    
    if (window.sectionsManager) {
        window.sectionsManager.addChatMessage('Tu', message, 'user');
        
        // Simulate AI response
        setTimeout(() => {
            const aiResponse = generateAIResponse(message);
            window.sectionsManager.addChatMessage('ALISON AI', aiResponse, 'ai');
        }, 1000);
    }
}

function generateAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('prezzo') || lowerMessage.includes('costo') || lowerMessage.includes('abbonamento')) {
        return "I nostri piani sono: Basic €69, Premium €149, Elite €199, Elegance €249. Ogni piano offre servizi diversi per la tua crescita.";
    } else if (lowerMessage.includes('community')) {
        return "La Community NEXSUS è un team di aiuto di gruppo dove puoi connetterti con altri professionisti e crescere insieme.";
    } else if (lowerMessage.includes('academy')) {
        return "L'Academy NEXSUS offre formazione digitale online e offline per sviluppare le tue competenze professionali.";
    } else if (lowerMessage.includes('coaching')) {
        return "Il nostro Coaching ti aiuta a capire chi sei e sapere quanto vali, con percorsi personalizzati di crescita.";
    } else if (lowerMessage.includes('networking')) {
        return "Il Networking NEXSUS ti permette di superare i tuoi limiti e conoscerti meglio attraverso connessioni strategiche.";
    } else {
        return "Grazie per la tua domanda! Puoi trovare informazioni dettagliate nelle varie sezioni della piattaforma NEXSUS.";
    }
}

function toggleAI() {
    const chatArea = document.querySelector('.chatbot-area');
    if (chatArea) {
        chatArea.style.display = chatArea.style.display === 'none' ? 'block' : 'none';
    }
}

// COMANDO 10: Collaboration functions
function showCandidaturaForm() {
    const form = document.getElementById('candidatura-form');
    if (form) {
        form.style.display = form.style.display === 'none' ? 'block' : 'none';
    }
}

function proponiPartnership() {
    window.open('mailto:evolutionacademy2026@virgilio.it?subject=Proposta Partnership NEXSUS', '_blank');
}

// COMANDO 11: Feedback functions
function generateReport() {
    const email = document.querySelector('input[name="email"]').value;
    if (!email) {
        if (window.sectionsManager) {
            window.sectionsManager.showNotification('Inserisci prima la tua email', 'error');
        }
        return;
    }
    
    const reportData = {
        email: email,
        timestamp: new Date().toISOString(),
        sections: ['Community', 'Academy', 'Coaching', 'Networking'],
        engagement: Math.floor(Math.random() * 100) + 1
    };
    
    if (window.sectionsManager) {
        window.sectionsManager.showNotification('Report generato e inviato via email!', 'success');
    }
}

// COMANDO 12: Subscription functions
function selectStage(stage, price) {
    if (window.sectionsManager) {
        window.sectionsManager.currentStage = { stage, price };
        window.sectionsManager.cartTotal = price;
        
        const cart = document.getElementById('cart');
        const cartContent = document.getElementById('cart-content');
        
        if (cart && cartContent) {
            cart.style.display = 'block';
            cartContent.innerHTML = `
                <div class="cart-item">
                    <h4>Stage ${stage.toUpperCase()}</h4>
                    <p>Prezzo: €${price}</p>
                    <p>Totale: €${price}</p>
                </div>
            `;
        }
        
        window.sectionsManager.showNotification(`Stage ${stage.toUpperCase()} aggiunto al carrello!`, 'success');
    }
}

function showStageInfo() {
    if (window.sectionsManager && window.sectionsManager.currentStage) {
        const stage = window.sectionsManager.currentStage;
        window.sectionsManager.showNotification(`Hai selezionato: ${stage.stage.toUpperCase()} - €${stage.price}`, 'info');
    } else {
        if (window.sectionsManager) {
            window.sectionsManager.showNotification('Seleziona prima uno stage', 'error');
        }
    }
}

function securePayment() {
    if (window.sectionsManager && window.sectionsManager.currentStage) {
        // Simulate SumUp payment redirect
        window.sectionsManager.showNotification('Reindirizzamento a pagamento sicuro SumUp...', 'info');
        setTimeout(() => {
            window.open('https://sumup.com/payment', '_blank');
        }, 1500);
    } else {
        if (window.sectionsManager) {
            window.sectionsManager.showNotification('Seleziona prima uno stage', 'error');
        }
    }
}

// COMANDO 13: App function
function openExternalApp() {
    if (window.sectionsManager) {
        window.sectionsManager.showNotification('Apertura app NEXSUS...', 'info');
    }
    // Simulate app opening
    setTimeout(() => {
        window.open('https://app.nexsus.com', '_blank');
    }, 1000);
}

// COMANDO 14: Prize functions
function openPremio(number) {
    if (window.sectionsManager) {
        window.sectionsManager.showNotification(`Apertura Premio ${number}...`, 'info');
    }
    // Simulate prize link opening
    setTimeout(() => {
        window.open(`https://premi.nexsus.com/premio${number}`, '_blank');
    }, 1000);
}

// Initialize Sections Manager
let sectionsManager;

document.addEventListener('DOMContentLoaded', () => {
    sectionsManager = new SectionsManager();
    window.sectionsManager = sectionsManager; // Make globally accessible
    
    // Add notification styles if not exists
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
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
            
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
});

// Export for external use
window.SectionsManager = SectionsManager;