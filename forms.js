/* NEXSUS Platform - Forms JavaScript */
/* Gestione avanzata di tutti i form della piattaforma */

class FormsManager {
    constructor() {
        this.validators = {};
        this.formData = {};
        this.uploadLimits = {
            'community-video': { maxSize: 100 * 1024 * 1024, maxDuration: 180 }, // 100MB, 3 min
            'media-upload': { maxFiles: 15, maxSize: 50 * 1024 * 1024 },
            'ai-media-upload': { maxFiles: 10, maxSize: 30 * 1024 * 1024 },
            'feedback-upload': { maxFiles: 5, maxSize: 20 * 1024 * 1024 },
            'candidatura-upload': { maxFiles: 10, maxSize: 50 * 1024 * 1024 },
            'territoriali-upload': { maxFiles: 5, maxSize: 30 * 1024 * 1024 }
        };
        
        this.init();
    }
    
    init() {
        this.setupValidators();
        this.setupFormHandlers();
        this.setupFileUploadHandlers();
        this.setupRealTimeValidation();
        this.setupAutoSave();
    }
    
    setupValidators() {
        this.validators = {
            email: (value) => {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return emailRegex.test(value);
            },
            
            phone: (value) => {
                const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,15}$/;
                return phoneRegex.test(value.replace(/\s/g, ''));
            },
            
            required: (value) => {
                return value && value.toString().trim().length > 0;
            },
            
            minLength: (value, min) => {
                return value && value.toString().length >= min;
            },
            
            maxLength: (value, max) => {
                return !value || value.toString().length <= max;
            },
            
            name: (value) => {
                const nameRegex = /^[a-zA-ZÀ-ÿ\s']{2,50}$/;
                return nameRegex.test(value);
            },
            
            city: (value) => {
                const cityRegex = /^[a-zA-ZÀ-ÿ\s'.-]{2,50}$/;
                return cityRegex.test(value);
            },
            
            profession: (value) => {
                return value && value.length >= 2 && value.length <= 100;
            },
            
            company: (value) => {
                return value && value.length >= 2 && value.length <= 100;
            }
        };
    }
    
    setupFormHandlers() {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmit(form);
            });
            
            // Add form ID for tracking
            if (!form.id) {
                form.id = 'form-' + Date.now();
            }
        });
    }
    
    setupFileUploadHandlers() {
        Object.keys(this.uploadLimits).forEach(uploadId => {
            const uploadElement = document.getElementById(uploadId);
            if (uploadElement) {
                uploadElement.addEventListener('change', (e) => {
                    this.handleFileUpload(uploadId, e.target.files);
                });
            }
        });
    }
    
    setupRealTimeValidation() {
        const inputs = document.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            input.addEventListener('input', () => {
                this.clearFieldError(input);
                
                // Real-time validation for specific fields
                if (input.type === 'email' || input.name === 'email') {
                    this.debounce(() => this.validateField(input), 500)();
                }
            });
        });
    }
    
    setupAutoSave() {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            const inputs = form.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                input.addEventListener('input', () => {
                    this.debounce(() => this.autoSaveForm(form), 2000)();
                });
            });
        });
    }
    
    handleFormSubmit(form) {
        const formId = form.id;
        
        // Clear previous errors
        this.clearFormErrors(form);
        
        // Validate form
        if (!this.validateForm(form)) {
            this.showFormError(form, 'Correggi gli errori evidenziati prima di continuare');
            return false;
        }
        
        // Collect form data
        const formData = this.collectFormData(form);
        
        // Show loading state
        this.setFormLoading(form, true);
        
        // Process form based on type
        this.processForm(form, formData)
            .then(result => {
                this.setFormLoading(form, false);
                this.showFormSuccess(form, result.message || 'Form inviato con successo!');
                
                // Clear form if successful
                if (result.clearForm !== false) {
                    form.reset();
                    this.clearAutoSave(formId);
                }
                
                // Send to admin panel
                this.sendToAdmin(formId, formData);
            })
            .catch(error => {
                this.setFormLoading(form, false);
                this.showFormError(form, error.message || 'Errore durante l\'invio del form');
            });
        
        return false;
    }
    
    validateForm(form) {
        let isValid = true;
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    validateField(field) {
        const value = field.value;
        const fieldName = field.name;
        const fieldType = field.type;
        let isValid = true;
        let errorMessage = '';
        
        // Required validation
        if (field.hasAttribute('required')) {
            if (!this.validators.required(value)) {
                isValid = false;
                errorMessage = 'Questo campo è obbligatorio';
            }
        }
        
        // Skip other validations if field is empty and not required
        if (!value && !field.hasAttribute('required')) {
            this.clearFieldError(field);
            return true;
        }
        
        // Email validation
        if ((fieldType === 'email' || fieldName === 'email') && value) {
            if (!this.validators.email(value)) {
                isValid = false;
                errorMessage = 'Inserisci un indirizzo email valido';
            }
        }
        
        // Phone validation
        if ((fieldType === 'tel' || fieldName === 'telefono') && value) {
            if (!this.validators.phone(value)) {
                isValid = false;
                errorMessage = 'Inserisci un numero di telefono valido';
            }
        }
        
        // Name validation
        if ((fieldName === 'nome' || fieldName === 'cognome') && value) {
            if (!this.validators.name(value)) {
                isValid = false;
                errorMessage = 'Il nome può contenere solo lettere, spazi e apostrofi';
            }
        }
        
        // City validation
        if ((fieldName === 'citta' || fieldName === 'provincia') && value) {
            if (!this.validators.city(value)) {
                isValid = false;
                errorMessage = 'Inserisci un nome di città valido';
            }
        }
        
        // Profession validation
        if (fieldName === 'professione' && value) {
            if (!this.validators.profession(value)) {
                isValid = false;
                errorMessage = 'La professione deve essere tra 2 e 100 caratteri';
            }
        }
        
        // Company validation
        if (fieldName === 'azienda' && value) {
            if (!this.validators.company(value)) {
                isValid = false;
                errorMessage = 'Il nome dell\'azienda deve essere tra 2 e 100 caratteri';
            }
        }
        
        // Textarea max length (feedback notes)
        if (fieldName === 'note' && value) {
            if (!this.validators.maxLength(value, 500)) {
                isValid = false;
                errorMessage = 'Il feedback non può superare i 500 caratteri';
            }
        }
        
        // Show/hide error
        if (isValid) {
            this.clearFieldError(field);
        } else {
            this.showFieldError(field, errorMessage);
        }
        
        return isValid;
    }
    
    handleFileUpload(uploadId, files) {
        const limits = this.uploadLimits[uploadId];
        if (!limits || !files.length) return;
        
        // Check file count
        if (limits.maxFiles && files.length > limits.maxFiles) {
            this.showNotification(`Massimo ${limits.maxFiles} file consentiti`, 'error');
            return;
        }
        
        // Check file sizes
        let totalSize = 0;
        const validFiles = [];
        
        Array.from(files).forEach(file => {
            if (limits.maxSize && file.size > limits.maxSize) {
                this.showNotification(`File ${file.name} troppo grande (max ${this.formatFileSize(limits.maxSize)})`, 'error');
                return;
            }
            
            totalSize += file.size;
            validFiles.push(file);
        });
        
        if (validFiles.length === 0) return;
        
        // Special handling for video files
        if (uploadId === 'community-video') {
            this.validateVideoFile(validFiles[0], limits);
        }
        
        // Process valid files
        this.processFileUpload(uploadId, validFiles);
    }
    
    validateVideoFile(file, limits) {
        if (!file.type.startsWith('video/')) {
            this.showNotification('Seleziona un file video valido', 'error');
            return false;
        }
        
        // Create video element to check duration
        const video = document.createElement('video');
        video.preload = 'metadata';
        
        video.onloadedmetadata = () => {
            if (limits.maxDuration && video.duration > limits.maxDuration) {
                this.showNotification(`Video troppo lungo (max ${limits.maxDuration / 60} minuti)`, 'error');
                return false;
            }
            
            URL.revokeObjectURL(video.src);
            return true;
        };
        
        video.src = URL.createObjectURL(file);
    }
    
    processFileUpload(uploadId, files) {
        const uploadElement = document.getElementById(uploadId);
        const previewContainer = this.findPreviewContainer(uploadElement);
        
        if (previewContainer) {
            this.createFilePreview(previewContainer, files);
        }
        
        this.showNotification(`${files.length} file caricati con successo`, 'success');
    }
    
    findPreviewContainer(uploadElement) {
        // Look for preview container near the upload element
        const containers = [
            uploadElement.parentNode.querySelector('.upload-preview'),
            uploadElement.parentNode.querySelector('#upload-preview'),
            document.getElementById('upload-preview')
        ];
        
        return containers.find(container => container !== null);
    }
    
    createFilePreview(container, files) {
        container.innerHTML = '';
        
        Array.from(files).forEach((file, index) => {
            const preview = document.createElement('div');
            preview.className = 'file-preview-item';
            preview.style.cssText = `
                display: inline-block;
                margin: 5px;
                padding: 10px;
                border: 2px solid #32ff32;
                border-radius: 10px;
                background: rgba(255, 255, 255, 0.05);
                text-align: center;
                position: relative;
                max-width: 120px;
            `;
            
            if (file.type.startsWith('image/')) {
                const img = document.createElement('img');
                img.src = URL.createObjectURL(file);
                img.style.cssText = 'width: 100px; height: 100px; object-fit: cover; border-radius: 5px;';
                preview.appendChild(img);
            } else if (file.type.startsWith('video/')) {
                const video = document.createElement('video');
                video.src = URL.createObjectURL(file);
                video.style.cssText = 'width: 100px; height: 100px; object-fit: cover; border-radius: 5px;';
                video.controls = true;
                preview.appendChild(video);
            } else {
                const icon = document.createElement('div');
                icon.style.cssText = 'width: 100px; height: 100px; display: flex; align-items: center; justify-content: center; font-size: 2rem; background: rgba(255, 255, 255, 0.1); border-radius: 5px;';
                icon.textContent = this.getFileIcon(file.type);
                preview.appendChild(icon);
            }
            
            const fileName = document.createElement('div');
            fileName.textContent = file.name.length > 15 ? file.name.substring(0, 12) + '...' : file.name;
            fileName.style.cssText = 'font-size: 0.8rem; margin-top: 5px; color: #e0e0e0; word-break: break-all;';
            preview.appendChild(fileName);
            
            const fileSize = document.createElement('div');
            fileSize.textContent = this.formatFileSize(file.size);
            fileSize.style.cssText = 'font-size: 0.7rem; color: #b0b0b0;';
            preview.appendChild(fileSize);
            
            // Remove button
            const removeBtn = document.createElement('button');
            removeBtn.textContent = '×';
            removeBtn.style.cssText = `
                position: absolute;
                top: -5px;
                right: -5px;
                width: 20px;
                height: 20px;
                border-radius: 50%;
                background: #ff6b6b;
                color: white;
                border: none;
                cursor: pointer;
                font-size: 0.8rem;
                display: flex;
                align-items: center;
                justify-content: center;
            `;
            removeBtn.onclick = () => {
                preview.remove();
                this.showNotification('File rimosso', 'info');
            };
            preview.appendChild(removeBtn);
            
            container.appendChild(preview);
        });
    }
    
    getFileIcon(mimeType) {
        if (mimeType.startsWith('image/')) return '🖼️';
        if (mimeType.startsWith('video/')) return '🎥';
        if (mimeType.includes('pdf')) return '📄';
        if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
        if (mimeType.includes('text')) return '📃';
        return '📁';
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    collectFormData(form) {
        const formData = new FormData(form);
        const data = {};
        
        // Convert FormData to regular object
        for (let [key, value] of formData.entries()) {
            if (data[key]) {
                // Handle multiple values (like checkboxes)
                if (Array.isArray(data[key])) {
                    data[key].push(value);
                } else {
                    data[key] = [data[key], value];
                }
            } else {
                data[key] = value;
            }
        }
        
        // Add metadata
        data._metadata = {
            formId: form.id,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };
        
        return data;
    }
    
    processForm(form, formData) {
        return new Promise((resolve, reject) => {
            // Simulate processing time
            const processingTime = Math.random() * 2000 + 1000; // 1-3 seconds
            
            setTimeout(() => {
                // Simulate occasional errors
                if (Math.random() < 0.05) { // 5% error rate
                    reject(new Error('Errore temporaneo del server. Riprova tra qualche minuto.'));
                    return;
                }
                
                // Success
                resolve({
                    success: true,
                    message: this.getSuccessMessage(form.id),
                    clearForm: true
                });
            }, processingTime);
        });
    }
    
    getSuccessMessage(formId) {
        const messages = {
            'community-form': 'Registrazione alla Community completata! Ti contatteremo presto.',
            'academy-form': 'Iscrizione all\'Academy confermata! Riceverai i dettagli del corso via email.',
            'coaching-form': 'Richiesta di Coaching ricevuta! Un coach ti contatterà entro 24 ore.',
            'networking-form': 'Benvenuto nel Network NEXSUS! Inizia subito a fare connessioni.',
            'feedback-form': 'Grazie per il tuo feedback! È molto importante per noi.',
            'territoriali-form': 'Richiesta per sezione territoriale inviata! La esamineremo al più presto.',
            'candidatura-form-element': 'Candidatura inviata con successo! Ti risponderemo entro una settimana.'
        };
        
        return messages[formId] || 'Form inviato con successo!';
    }
    
    sendToAdmin(formType, formData) {
        // Send notification to admin panel
        const notification = {
            type: formType.replace('-form', '').replace('-element', ''),
            data: formData,
            timestamp: new Date().toISOString(),
            id: Date.now()
        };
        
        // Store in localStorage
        const notifications = JSON.parse(localStorage.getItem('nexsus_notifications') || '[]');
        notifications.unshift(notification);
        localStorage.setItem('nexsus_notifications', JSON.stringify(notifications.slice(0, 100)));
        
        // Dispatch event for real-time updates
        document.dispatchEvent(new CustomEvent('nexsusNotification', { detail: notification }));
    }
    
    autoSaveForm(form) {
        const formData = this.collectFormData(form);
        const formId = form.id;
        
        // Save to localStorage
        localStorage.setItem(`nexsus_autosave_${formId}`, JSON.stringify({
            data: formData,
            timestamp: new Date().toISOString()
        }));
    }
    
    loadAutoSave(form) {
        const formId = form.id;
        const saved = localStorage.getItem(`nexsus_autosave_${formId}`);
        
        if (saved) {
            const { data, timestamp } = JSON.parse(saved);
            const saveDate = new Date(timestamp);
            const now = new Date();
            
            // Only restore if saved within last 24 hours
            if (now - saveDate < 24 * 60 * 60 * 1000) {
                this.populateForm(form, data);
                this.showNotification('Dati del form ripristinati automaticamente', 'info');
            } else {
                this.clearAutoSave(formId);
            }
        }
    }
    
    populateForm(form, data) {
        Object.keys(data).forEach(key => {
            if (key.startsWith('_')) return; // Skip metadata
            
            const field = form.querySelector(`[name="${key}"]`);
            if (field) {
                if (field.type === 'checkbox' || field.type === 'radio') {
                    field.checked = field.value === data[key];
                } else {
                    field.value = data[key];
                }
            }
        });
    }
    
    clearAutoSave(formId) {
        localStorage.removeItem(`nexsus_autosave_${formId}`);
    }
    
    // UI Helper Methods
    showFieldError(field, message) {
        this.clearFieldError(field);
        
        field.classList.add('error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error-message';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #ff6b6b;
            font-size: 0.8rem;
            margin-top: 5px;
            animation: fadeIn 0.3s ease-out;
        `;
        
        field.parentNode.insertBefore(errorDiv, field.nextSibling);
    }
    
    clearFieldError(field) {
        field.classList.remove('error');
        const errorMsg = field.parentNode.querySelector('.field-error-message');
        if (errorMsg) {
            errorMsg.remove();
        }
    }
    
    clearFormErrors(form) {
        form.querySelectorAll('.error').forEach(field => {
            this.clearFieldError(field);
        });
        
        const formError = form.querySelector('.form-error-message');
        if (formError) {
            formError.remove();
        }
    }
    
    showFormError(form, message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'form-error-message';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            background: rgba(255, 107, 107, 0.1);
            border: 2px solid #ff6b6b;
            color: #ff6b6b;
            padding: 15px;
            border-radius: 10px;
            margin: 15px 0;
            text-align: center;
            animation: shake 0.5s ease-in-out;
        `;
        
        form.insertBefore(errorDiv, form.firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }
    
    showFormSuccess(form, message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'form-success-message';
        successDiv.textContent = message;
        successDiv.style.cssText = `
            background: rgba(50, 255, 50, 0.1);
            border: 2px solid #32ff32;
            color: #32ff32;
            padding: 15px;
            border-radius: 10px;
            margin: 15px 0;
            text-align: center;
            animation: fadeIn 0.5s ease-out;
        `;
        
        form.insertBefore(successDiv, form.firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.remove();
            }
        }, 5000);
    }
    
    setFormLoading(form, loading) {
        const submitBtn = form.querySelector('button[type="submit"]');
        
        if (loading) {
            form.classList.add('loading');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.setAttribute('data-original-text', submitBtn.textContent);
                submitBtn.textContent = 'Invio in corso...';
            }
        } else {
            form.classList.remove('loading');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = submitBtn.getAttribute('data-original-text') || 'Invia';
            }
        }
    }
    
    showNotification(message, type = 'info') {
        // Use the notification system from sections.js if available
        if (window.sectionsManager) {
            window.sectionsManager.showNotification(message, type);
        } else {
            // Fallback notification
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
    
    // Utility Methods
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize Forms Manager
let formsManager;

document.addEventListener('DOMContentLoaded', () => {
    formsManager = new FormsManager();
    window.formsManager = formsManager; // Make globally accessible
    
    // Load auto-saved data for all forms
    document.querySelectorAll('form').forEach(form => {
        formsManager.loadAutoSave(form);
    });
    
    // Add CSS animations if not exists
    if (!document.querySelector('#forms-animations')) {
        const style = document.createElement('style');
        style.id = 'forms-animations';
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
            
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            .loading {
                position: relative;
                pointer-events: none;
            }
            
            .loading::after {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(26, 26, 46, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: inherit;
                z-index: 10;
            }
        `;
        document.head.appendChild(style);
    }
});

// Export for external use
window.FormsManager = FormsManager;