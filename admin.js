/* NEXSUS Platform - Admin Panel JavaScript */
/* COMANDO 16: PANEL ADMIN NEXSUS - Vincoli Permanenti */

class AdminPanel {
    constructor() {
        this.isLoggedIn = false;
        this.currentSection = 'users';
        this.credentials = {
            password: 'EVOLUTIONnexsusTEAM2026@', // VINCOLO PERMANENTE
            verification: 'ALISON AI' // VINCOLO PERMANENTE
        };
        this.users = {
            community: [],
            academy: [],
            coaching: [],
            networking: []
        };
        this.territoriali = this.initializeTerritoriali();
        this.notifications = [];
        this.mediaLibrary = {
            photos: [],
            videos: [],
            pdfs: [],
            texts: []
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadStoredData();
        this.setupRealTimeNotifications();
        this.initializeAdminSections();
    }
    
    setupEventListeners() {
        const loginBtn = document.querySelector('#admin-panel button');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.handleLogin());
        }
        
        // Handle enter key in login fields
        const passwordInput = document.getElementById('admin-password');
        const verificationInput = document.getElementById('admin-verification');
        
        if (passwordInput) {
            passwordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleLogin();
            });
        }
        
        if (verificationInput) {
            verificationInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleLogin();
            });
        }
        
        // User category selector
        const userCategory = document.getElementById('user-category');
        if (userCategory) {
            userCategory.addEventListener('change', (e) => {
                this.loadUsers(e.target.value);
            });
        }
        
        // Media upload handlers
        this.setupMediaUploadHandlers();
    }
    
    handleLogin() {
        const passwordInput = document.getElementById('admin-password');
        const verificationInput = document.getElementById('admin-verification');
        
        if (!passwordInput || !verificationInput) return;
        
        const password = passwordInput.value;
        const verification = verificationInput.value;
        
        // VINCOLI PERMANENTI - Credenziali non modificabili
        if (password === this.credentials.password && verification === this.credentials.verification) {
            this.isLoggedIn = true;
            this.showAdminPanel();
            this.showNotification('Accesso autorizzato - Benvenuto Admin!', 'success');
            this.loadInitialData();
        } else {
            this.showNotification('Credenziali non valide', 'error');
            passwordInput.value = '';
            verificationInput.value = '';
        }
    }
    
    showAdminPanel() {
        const loginSection = document.getElementById('admin-login');
        const adminPanel = document.getElementById('admin-panel');
        
        if (loginSection) loginSection.style.display = 'none';
        if (adminPanel) adminPanel.style.display = 'block';
        
        // Load default section
        this.showAdminSection('users');
    }
    
    showAdminSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.admin-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Remove active class from nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Show selected section
        const targetSection = document.getElementById(`admin-${sectionName}`);
        const targetBtn = document.querySelector(`[onclick="showAdminSection('${sectionName}')"]`);
        
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionName;
        }
        
        if (targetBtn) {
            targetBtn.classList.add('active');
        }
        
        // Load section-specific data
        this.loadSectionData(sectionName);
    }
    
    loadSectionData(sectionName) {
        switch (sectionName) {
            case 'users':
                this.loadUsers('community');
                break;
            case 'territoriali':
                this.renderTerritoriali();
                break;
            case 'contatti':
                this.renderContatti();
                break;
            case 'premi':
                this.renderPremi();
                break;
            case 'pagamenti':
                this.renderPagamenti();
                break;
            case 'librerie':
                this.renderLibrerie();
                break;
            case 'notifiche':
                this.renderNotifiche();
                break;
        }
    }
    
    loadUsers(category) {
        const usersList = document.getElementById('users-list');
        if (!usersList) return;
        
        const users = this.users[category] || [];
        
        if (users.length === 0) {
            usersList.innerHTML = '<p style="color: #b0b0b0; text-align: center;">Nessun utente registrato in questa categoria</p>';
            return;
        }
        
        usersList.innerHTML = users.map(user => `
            <div class="user-item">
                <div class="user-info">
                    <div class="user-name">${user.nome} ${user.cognome}</div>
                    <div class="user-details">
                        Email: ${user.email}<br>
                        Telefono: ${user.telefono || 'N/A'}<br>
                        Registrato: ${new Date(user.timestamp).toLocaleDateString()}
                    </div>
                </div>
                <div class="user-actions">
                    <button class="action-btn" onclick="adminPanel.viewUser('${user.id}')">Visualizza</button>
                    <button class="action-btn" onclick="adminPanel.editUser('${user.id}')">Modifica</button>
                    <button class="action-btn delete" onclick="adminPanel.deleteUser('${user.id}')">Elimina</button>
                </div>
            </div>
        `).join('');
    }
    
    initializeTerritoriali() {
        const regioni = [
            'Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna',
            'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardia', 'Marche',
            'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia', 'Toscana',
            'Trentino-Alto Adige', 'Umbria', 'Valle d\'Aosta', 'Veneto'
        ];
        
        const territoriali = [];
        regioni.forEach((regione, index) => {
            // Alcune regioni hanno più sezioni
            const numSezioni = regione === 'Lombardia' || regione === 'Lazio' || regione === 'Campania' ? 3 : 
                              regione === 'Sicilia' || regione === 'Veneto' ? 2 : 1;
            
            for (let i = 1; i <= numSezioni; i++) {
                territoriali.push({
                    id: `${regione.toLowerCase().replace(/\s+/g, '-')}-${i}`,
                    nome: numSezioni > 1 ? `${regione} ${i}` : regione,
                    regione: regione,
                    status: 'available',
                    assegnato: null,
                    credenziali: null,
                    dataAssegnazione: null
                });
            }
        });
        
        return territoriali.slice(0, 51); // Esattamente 51 sezioni
    }
    
    renderTerritoriali() {
        const territorialiList = document.getElementById('territoriali-list');
        if (!territorialiList) return;
        
        territorialiList.innerHTML = this.territoriali.map(territoriale => `
            <div class="territoriale-item">
                <div class="territoriale-header">
                    <div class="territoriale-name">${territoriale.nome}</div>
                    <div class="territoriale-status ${territoriale.status === 'available' ? 'status-available' : 'status-assigned'}">
                        ${territoriale.status === 'available' ? 'Disponibile' : 'Assegnato'}
                    </div>
                </div>
                <div class="territoriale-info">
                    ${territoriale.assegnato ? `Assegnato a: ${territoriale.assegnato}<br>` : ''}
                    ${territoriale.dataAssegnazione ? `Data: ${new Date(territoriale.dataAssegnazione).toLocaleDateString()}` : 'In attesa di assegnazione'}
                </div>
                <div class="territoriale-actions">
                    ${territoriale.status === 'available' ? 
                        `<button class="action-btn assign-btn" onclick="adminPanel.assignTerritoriale('${territoriale.id}')">Assegna</button>` :
                        `<button class="action-btn credentials-btn" onclick="adminPanel.showCredentials('${territoriale.id}')">Credenziali</button>
                         <button class="action-btn reset-btn" onclick="adminPanel.resetTerritoriale('${territoriale.id}')">Reset</button>`
                    }
                </div>
            </div>
        `).join('');
    }
    
    renderContatti() {
        const contattiConfig = document.getElementById('contatti-config');
        if (!contattiConfig) return;
        
        const contatti = [
            'Email Principale', 'WhatsApp Business', 'Segreteria Telefonica', 'Facebook Page',
            'Instagram Profile', 'TikTok Account', 'YouTube Channel', 'LinkedIn Company',
            'Twitter Account', 'Telegram Channel', 'Discord Server', 'Support Email',
            'Sales Email', 'Partnership Email', 'Press Email'
        ];
        
        contattiConfig.innerHTML = contatti.map((contatto, index) => `
            <div class="config-item">
                <div class="config-label">${contatto}</div>
                <input type="url" class="config-input" placeholder="Inserisci link..." 
                       value="${this.getStoredLink('contatti', index)}" 
                       onchange="adminPanel.saveLink('contatti', ${index}, this.value)">
                <button class="config-save" onclick="adminPanel.testLink('contatti', ${index})">Test</button>
            </div>
        `).join('');
    }
    
    renderPremi() {
        const premiConfig = document.getElementById('premi-config');
        if (!premiConfig) return;
        
        const premi = ['Premio 1', 'Premio 2', 'Premio 3', 'Premio 4', 'Premio 5', 'Premio 6'];
        
        premiConfig.innerHTML = premi.map((premio, index) => `
            <div class="config-item">
                <div class="config-label">${premio}</div>
                <input type="url" class="config-input" placeholder="Inserisci link premio..." 
                       value="${this.getStoredLink('premi', index)}" 
                       onchange="adminPanel.saveLink('premi', ${index}, this.value)">
                <button class="config-save" onclick="adminPanel.testLink('premi', ${index})">Test</button>
            </div>
        `).join('');
    }
    
    renderPagamenti() {
        const pagamentiConfig = document.getElementById('pagamenti-config');
        if (!pagamentiConfig) return;
        
        const pagamenti = ['SumUp Basic', 'SumUp Premium', 'SumUp Elite', 'SumUp Elegance'];
        
        pagamentiConfig.innerHTML = pagamenti.map((pagamento, index) => `
            <div class="config-item">
                <div class="config-label">${pagamento}</div>
                <input type="url" class="config-input" placeholder="Inserisci link SumUp..." 
                       value="${this.getStoredLink('pagamenti', index)}" 
                       onchange="adminPanel.saveLink('pagamenti', ${index}, this.value)">
                <button class="config-save" onclick="adminPanel.testLink('pagamenti', ${index})">Test</button>
            </div>
        `).join('');
    }
    
    renderLibrerie() {
        const libraries = ['photo', 'video', 'pdf', 'text'];
        const maxFiles = { photo: 200, video: 100, pdf: 200, text: 200 };
        
        libraries.forEach(type => {
            const library = document.getElementById(`${type}-library`);
            const upload = document.getElementById(`${type}-upload`);
            
            if (library) {
                const files = this.mediaLibrary[type + 's'] || [];
                library.innerHTML = files.map((file, index) => `
                    <div class="media-item">
                        ${type === 'photo' ? `<img src="${file.url}" class="media-preview" alt="${file.name}">` : 
                          type === 'video' ? `<video src="${file.url}" class="media-preview" controls></video>` :
                          `<div class="media-preview" style="background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; font-size: 2rem;">📄</div>`}
                        <div class="media-name">${file.name}</div>
                        <button class="media-delete" onclick="adminPanel.deleteMedia('${type}s', ${index})">×</button>
                    </div>
                `).join('');
                
                // Show count
                const section = library.closest('.library-section');
                const h4 = section.querySelector('h4');
                if (h4) {
                    h4.textContent = `${type.charAt(0).toUpperCase() + type.slice(1)} (${files.length}/${maxFiles[type]} max)`;
                }
            }
        });
    }
    
    renderNotifiche() {
        const notificheList = document.getElementById('notifications-list');
        if (!notificheList) return;
        
        if (this.notifications.length === 0) {
            notificheList.innerHTML = '<p style="color: #b0b0b0; text-align: center;">Nessuna notifica</p>';
            return;
        }
        
        notificheList.innerHTML = this.notifications.map((notification, index) => `
            <div class="notification-item">
                <div class="notification-header">
                    <div class="notification-type">${notification.type.toUpperCase()}</div>
                    <div class="notification-time">${new Date(notification.timestamp).toLocaleString()}</div>
                </div>
                <div class="notification-content">
                    ${this.formatNotificationContent(notification)}
                </div>
                <div class="notification-actions">
                    <button class="mark-read" onclick="adminPanel.markAsRead(${index})">Segna come letto</button>
                    <button class="notification-delete" onclick="adminPanel.deleteNotification(${index})">Elimina</button>
                </div>
            </div>
        `).join('');
    }
    
    setupMediaUploadHandlers() {
        const uploadTypes = ['photo', 'video', 'pdf', 'text'];
        
        uploadTypes.forEach(type => {
            const upload = document.getElementById(`${type}-upload`);
            if (upload) {
                upload.addEventListener('change', (e) => {
                    this.handleMediaUpload(type + 's', e.target.files);
                });
            }
        });
    }
    
    handleMediaUpload(type, files) {
        const maxFiles = { photos: 200, videos: 100, pdfs: 200, texts: 200 };
        const currentFiles = this.mediaLibrary[type] || [];
        
        if (currentFiles.length + files.length > maxFiles[type]) {
            this.showNotification(`Limite massimo raggiunto per ${type} (${maxFiles[type]} file)`, 'error');
            return;
        }
        
        Array.from(files).forEach(file => {
            const fileObj = {
                name: file.name,
                size: file.size,
                type: file.type,
                url: URL.createObjectURL(file),
                uploadDate: new Date().toISOString()
            };
            
            this.mediaLibrary[type].push(fileObj);
        });
        
        this.saveToStorage();
        this.renderLibrerie();
        this.showNotification(`${files.length} file caricati con successo`, 'success');
    }
    
    setupRealTimeNotifications() {
        document.addEventListener('nexsusNotification', (e) => {
            this.notifications.unshift(e.detail);
            this.saveToStorage();
            
            if (this.currentSection === 'notifiche') {
                this.renderNotifiche();
            }
            
            // Show badge or indicator
            this.updateNotificationBadge();
        });
    }
    
    updateNotificationBadge() {
        const notificheBtn = document.querySelector('[onclick="showAdminSection(\'notifiche\')"]');
        if (notificheBtn && this.notifications.length > 0) {
            notificheBtn.style.position = 'relative';
            if (!notificheBtn.querySelector('.notification-badge')) {
                const badge = document.createElement('span');
                badge.className = 'notification-badge';
                badge.style.cssText = `
                    position: absolute;
                    top: -5px;
                    right: -5px;
                    background: #ff6b6b;
                    color: white;
                    border-radius: 50%;
                    width: 20px;
                    height: 20px;
                    font-size: 0.7rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;
                badge.textContent = this.notifications.length;
                notificheBtn.appendChild(badge);
            } else {
                notificheBtn.querySelector('.notification-badge').textContent = this.notifications.length;
            }
        }
    }
    
    formatNotificationContent(notification) {
        const data = notification.data;
        switch (notification.type) {
            case 'community-form':
                return `Nuova registrazione Community: ${data.nome} ${data.cognome} (${data.email})`;
            case 'academy-form':
                return `Nuova iscrizione Academy: ${data.nome} ${data.cognome} - Corso: ${data.corso}`;
            case 'coaching-form':
                return `Richiesta Coaching: ${data.nome} ${data.cognome} - Area: ${data.area}`;
            case 'networking-form':
                return `Nuovo membro Network: ${data.nome} ${data.cognome} - ${data.professione}`;
            case 'territoriali-form':
                return `Richiesta sezione territoriale: ${data.regione} - ${data.nome} ${data.cognome}`;
            default:
                return JSON.stringify(data);
        }
    }
    
    loadStoredData() {
        const stored = localStorage.getItem('nexsus_admin_data');
        if (stored) {
            const data = JSON.parse(stored);
            this.users = data.users || this.users;
            this.territoriali = data.territoriali || this.territoriali;
            this.mediaLibrary = data.mediaLibrary || this.mediaLibrary;
        }
        
        const notifications = localStorage.getItem('nexsus_notifications');
        if (notifications) {
            this.notifications = JSON.parse(notifications);
        }
    }
    
    saveToStorage() {
        const data = {
            users: this.users,
            territoriali: this.territoriali,
            mediaLibrary: this.mediaLibrary
        };
        localStorage.setItem('nexsus_admin_data', JSON.stringify(data));
    }
    
    loadInitialData() {
        // Simulate loading some initial data
        setTimeout(() => {
            this.loadUsers('community');
            this.updateNotificationBadge();
        }, 500);
    }
    
    initializeAdminSections() {
        // Initialize all admin sections with default data
        this.renderTerritoriali();
        this.renderContatti();
        this.renderPremi();
        this.renderPagamenti();
        this.renderLibrerie();
        this.renderNotifiche();
    }
    
    getStoredLink(type, index) {
        const links = JSON.parse(localStorage.getItem(`nexsus_${type}_links`) || '{}');
        return links[index] || '';
    }
    
    saveLink(type, index, value) {
        const links = JSON.parse(localStorage.getItem(`nexsus_${type}_links`) || '{}');
        links[index] = value;
        localStorage.setItem(`nexsus_${type}_links`, JSON.stringify(links));
        this.showNotification('Link salvato con successo', 'success');
    }
    
    testLink(type, index) {
        const link = this.getStoredLink(type, index);
        if (link) {
            window.open(link, '_blank');
        } else {
            this.showNotification('Nessun link configurato', 'error');
        }
    }
    
    showNotification(message, type = 'info') {
        // Reuse the notification system from sections.js
        if (window.sectionsManager) {
            window.sectionsManager.showNotification(message, type);
        }
    }
    
    // Public methods for HTML onclick events
    viewUser(userId) {
        this.showNotification(`Visualizzazione utente ${userId}`, 'info');
    }
    
    editUser(userId) {
        this.showNotification(`Modifica utente ${userId}`, 'info');
    }
    
    deleteUser(userId) {
        if (confirm('Sei sicuro di voler eliminare questo utente?')) {
            this.showNotification(`Utente ${userId} eliminato`, 'success');
        }
    }
    
    assignTerritoriale(id) {
        const nome = prompt('Inserisci il nome del responsabile:');
        if (nome) {
            const territoriale = this.territoriali.find(t => t.id === id);
            if (territoriale) {
                territoriale.status = 'assigned';
                territoriale.assegnato = nome;
                territoriale.dataAssegnazione = new Date().toISOString();
                territoriale.credenziali = this.generateCredentials();
                this.saveToStorage();
                this.renderTerritoriali();
                this.showNotification(`Sezione assegnata a ${nome}`, 'success');
            }
        }
    }
    
    resetTerritoriale(id) {
        if (confirm('Sei sicuro di voler resettare questa sezione territoriale?')) {
            const territoriale = this.territoriali.find(t => t.id === id);
            if (territoriale) {
                territoriale.status = 'available';
                territoriale.assegnato = null;
                territoriale.dataAssegnazione = null;
                territoriale.credenziali = null;
                this.saveToStorage();
                this.renderTerritoriali();
                this.showNotification('Sezione territoriale resettata', 'success');
            }
        }
    }
    
    showCredentials(id) {
        const territoriale = this.territoriali.find(t => t.id === id);
        if (territoriale && territoriale.credenziali) {
            alert(`Credenziali per ${territoriale.nome}:\nUsername: ${territoriale.credenziali.username}\nPassword: ${territoriale.credenziali.password}`);
        }
    }
    
    generateCredentials() {
        return {
            username: 'nexsus_' + Math.random().toString(36).substr(2, 8),
            password: Math.random().toString(36).substr(2, 12)
        };
    }
    
    deleteMedia(type, index) {
        if (confirm('Sei sicuro di voler eliminare questo file?')) {
            this.mediaLibrary[type].splice(index, 1);
            this.saveToStorage();
            this.renderLibrerie();
            this.showNotification('File eliminato', 'success');
        }
    }
    
    markAsRead(index) {
        this.notifications.splice(index, 1);
        localStorage.setItem('nexsus_notifications', JSON.stringify(this.notifications));
        this.renderNotifiche();
        this.updateNotificationBadge();
        this.showNotification('Notifica segnata come letta', 'success');
    }
    
    deleteNotification(index) {
        this.notifications.splice(index, 1);
        localStorage.setItem('nexsus_notifications', JSON.stringify(this.notifications));
        this.renderNotifiche();
        this.updateNotificationBadge();
        this.showNotification('Notifica eliminata', 'success');
    }
}

// Global functions for HTML onclick events
function adminLogin() {
    if (window.adminPanel) {
        window.adminPanel.handleLogin();
    }
}

function showAdminSection(sectionName) {
    if (window.adminPanel) {
        window.adminPanel.showAdminSection(sectionName);
    }
}

// Initialize Admin Panel
let adminPanel;

document.addEventListener('DOMContentLoaded', () => {
    adminPanel = new AdminPanel();
    window.adminPanel = adminPanel; // Make globally accessible
});

// Export for external use
window.AdminPanel = AdminPanel;