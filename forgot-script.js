// Configuración EmailJS - REEMPLAZA CON TUS VALORES
const EMAIL_CONFIG = {
    SERVICE_ID: 'service_0jg6wa6',     // Tu Service ID de EmailJS
    TEMPLATE_ID: 'template_vzhfu07',   // Tu Template ID para recuperación
    PUBLIC_KEY: 'fh0DgfgMBxVF4GUGw'     // Tu Public Key
};

// Función para generar token único
function generateResetToken() {
    // Generar token único usando timestamp + random
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `${timestamp}_${random}`;
}

// Función para mostrar mensajes de estado
function showStatus(message, isError = false) {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = `status ${isError ? 'error' : 'success'} show`;
    
    setTimeout(() => {
        status.classList.remove('show');
    }, 8000);
}

// Función para validar email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Función para manejar el estado del botón
function setButtonState(loading) {
    const btn = document.getElementById('sendBtn');
    const originalText = 'Enviar Enlace de Recuperación';
    const loadingText = ' Enviando Enlace...';
    
    if (loading) {
        btn.textContent = loadingText;
        btn.disabled = true;
        btn.classList.add('loading');
    } else {
        btn.textContent = originalText;
        btn.disabled = false;
        btn.classList.remove('loading');
    }
}

// Función para cargar EmailJS
function loadEmailJS() {
    return new Promise((resolve, reject) => {
        if (window.emailjs) {
            resolve();
            return;
        }
        
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
        script.onload = () => {
            emailjs.init(EMAIL_CONFIG.PUBLIC_KEY);
            resolve();
        };
        script.onerror = () => reject(new Error('Error al cargar EmailJS'));
        document.head.appendChild(script);
    });
}

// Función para crear enlace de recuperación
function createResetLink(email, token) {
    // Obtener la URL base actual
    const baseUrl = window.location.origin + window.location.pathname.replace('forgot-password.html', '');
    
    // Crear enlace con token
    return `${baseUrl}reset-password.html?token=${token}&email=${encodeURIComponent(email)}`;
}

// Función para enviar enlace de recuperación por email
async function sendResetLink(email, resetLink) {
    try {
        await loadEmailJS();
        
        const templateParams = {
            to_email: email,
            user_email: email,
            reset_link: resetLink,
            subject: 'Recuperar Contraseña - Enlace de Restablecimiento',
            message: `Hola,

Has solicitado restablecer tu contraseña. Haz clic en el siguiente enlace para crear una nueva contraseña:

${resetLink}

Este enlace es válido por 1 hora.
Si no solicitaste este cambio, ignora este email.

¡Gracias!`,
            from_name: 'Sistema de Recuperación'
        };

        const response = await emailjs.send(
            EMAIL_CONFIG.SERVICE_ID,
            EMAIL_CONFIG.TEMPLATE_ID,
            templateParams
        );

        return response;
    } catch (error) {
        throw error;
    }
}

// Función para guardar token temporalmente
function saveResetToken(email, token) {
    const expirationTime = Date.now() + (60 * 60 * 1000); // 1 hora
    
    const resetData = {
        email: email,
        token: token,
        expiration: expirationTime,
        timestamp: Date.now()
    };
    
    // Guardar en localStorage (persiste entre páginas)
    try {
        // Obtener tokens existentes
        const existingTokens = JSON.parse(localStorage.getItem('resetTokens') || '{}');
        
        // Agregar nuevo token
        existingTokens[token] = resetData;
        
        // Limpiar tokens expirados
        const now = Date.now();
        Object.keys(existingTokens).forEach(key => {
            if (existingTokens[key].expiration < now) {
                delete existingTokens[key];
            }
        });
        
        localStorage.setItem('resetTokens', JSON.stringify(existingTokens));
        
    } catch (e) {
        console.log('Error al guardar token:', e);
        throw new Error('No se pudo guardar el token de recuperación');
    }
}

// Función principal del formulario
function handleForgotPassword(e) {
    e.preventDefault(); // EVITA LA REDIRECCIÓN AUTOMÁTICA DEL FORM
    
    const email = document.getElementById('email').value.trim();
    
    // Validar email
    if (!email) {
        showStatus(' Por favor ingresa tu email', true);
        return;
    }
    
    if (!validateEmail(email)) {
        showStatus(' Email no válido', true);
        return;
    }
    
    // Verificar configuración
    if (EMAIL_CONFIG.SERVICE_ID === 'service_xxxxxxx') {
        showStatus(' EmailJS no está configurado. Revisa el código.', true);
        return;
    }
    
    // Mostrar estado de carga
    setButtonState(true);
    
    // Generar token único
    const resetToken = generateResetToken();
    
    // Crear enlace de recuperación
    const resetLink = createResetLink(email, resetToken);
    
    // Guardar token
    try {
        saveResetToken(email, resetToken);
    } catch (error) {
        showStatus(' Error al procesar la solicitud', true);
        setButtonState(false);
        return;
    }
    
    // Enviar enlace por email
    sendResetLink(email, resetLink)
        .then(() => {
            showStatus(' ¡Enlace enviado! Revisa tu email y haz clic en el enlace para cambiar tu contraseña (puede estar en spam).');
            
            // Limpiar formulario
            document.getElementById('email').value = '';
            
            // Cambiar texto del botón
            setTimeout(() => {
                const btn = document.getElementById('sendBtn');
                btn.textContent = ' Enviar Otro Enlace';
            }, 2000);
        })
        .catch((error) => {
            console.error('Error:', error);
            let errorMessage = ' Error al enviar el enlace';
            
            if (error.text) {
                if (error.text.includes('401')) {
                    errorMessage = ' Error de autenticación. Verifica tu Public Key';
                } else if (error.text.includes('404')) {
                    errorMessage = ' Error de servicio o template no encontrado';
                }
            }
            
            showStatus(errorMessage, true);
        })
        .finally(() => {
            setButtonState(false);
        });
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('forgotForm');
    const emailInput = document.getElementById('email');
    
    if (form) {
        form.addEventListener('submit', handleForgotPassword);
    }
    
    // Validación en tiempo real
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            const email = this.value.trim();
            if (email && !validateEmail(email)) {
                this.style.borderColor = '#f44336';
                showStatus('❌ Email no válido', true);
            } else if (email) {
                this.style.borderColor = '#4caf50';
            }
        });
        
        emailInput.addEventListener('input', function() {
            this.style.borderColor = '';
        });
    }
});

// Función para debug
function debugForgotPassword() {
    console.log('=== DEBUG FORGOT PASSWORD ===');
    console.log('EmailJS Config:', EMAIL_CONFIG);
    console.log('EmailJS loaded:', !!window.emailjs);
    console.log('Reset Tokens:', JSON.parse(localStorage.getItem('resetTokens') || '{}'));
    console.log('============================');
}