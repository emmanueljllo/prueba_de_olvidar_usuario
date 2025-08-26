// Base de datos simulada (misma que en login-script.js)
let USERS_DB = [
    {
        email: 'admin@gmail.com',
        password: 'admin123',
        name: 'Administrador'
    },
    {
        email: 'usuario@gmail.com',
        password: 'usuario123',
        name: 'Usuario Demo'
    }
];

// Función para obtener parámetros de la URL
function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// Función para validar token de recuperación
function validateResetToken(token, email) {
    if (!token || !email) {
        return { valid: false, message: 'Enlace inválido. Falta token o email.' };
    }
    
    try {
        const resetTokens = JSON.parse(localStorage.getItem('resetTokens') || '{}');
        const tokenData = resetTokens[token];
        
        if (!tokenData) {
            return { valid: false, message: 'Token no encontrado o inválido.' };
        }
        
        // Verificar si el token ha expirado
        if (Date.now() > tokenData.expiration) {
            // Limpiar token expirado
            delete resetTokens[token];
            localStorage.setItem('resetTokens', JSON.stringify(resetTokens));
            return { valid: false, message: 'El enlace ha expirado. Solicita uno nuevo.' };
        }
        
        // Verificar si el email coincide
        if (tokenData.email.toLowerCase() !== email.toLowerCase()) {
            return { valid: false, message: 'El enlace no corresponde a este email.' };
        }
        
        return { valid: true, message: 'Token válido', data: tokenData };
        
    } catch (e) {
        console.error('Error al validar token:', e);
        return { valid: false, message: 'Error al procesar el enlace.' };
    }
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

// Función para validar contraseña
function validatePassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    let strength = 0;
    let messages = [];
    
    if (password.length >= minLength) {
        strength += 25;
    } else {
        messages.push(`Mínimo ${minLength} caracteres`);
    }
    
    if (hasUpperCase) {
        strength += 25;
    } else {
        messages.push('Una mayúscula');
    }
    
    if (hasLowerCase) {
        strength += 25;
    } else {
        messages.push('Una minúscula');
    }
    
    if (hasNumbers) {
        strength += 25;
    } else {
        messages.push('Un número');
    }
    
    return {
        strength: strength,
        isValid: strength >= 75, // Al menos 3 de 4 criterios
        messages: messages
    };
}

// Función para mostrar fuerza de contraseña
function updatePasswordStrength(password) {
    const strengthBar = document.getElementById('passwordStrength');
    const validation = validatePassword(password);
    
    if (password.length === 0) {
        strengthBar.className = 'password-strength';
        return;
    }
    
    if (validation.strength <= 25) {
        strengthBar.className = 'password-strength weak';
    } else if (validation.strength <= 50) {
        strengthBar.className = 'password-strength medium';
    } else {
        strengthBar.className = 'password-strength strong';
    }
}

// Función para verificar coincidencia de contraseñas
function updatePasswordMatch(password, confirmPassword) {
    const matchDiv = document.getElementById('passwordMatch');
    
    if (confirmPassword.length === 0) {
        matchDiv.className = 'password-match';
        return;
    }
    
    if (password === confirmPassword) {
        matchDiv.className = 'password-match show match';
        matchDiv.textContent = '✅ Las contraseñas coinciden';
    } else {
        matchDiv.className = 'password-match show no-match';
        matchDiv.textContent = '❌ Las contraseñas no coinciden';
    }
}

// Función para actualizar contraseña en la base de datos
function updateUserPassword(email, newPassword) {
    // Buscar usuario en la base de datos simulada
    const userIndex = USERS_DB.findIndex(user => 
        user.email.toLowerCase() === email.toLowerCase()
    );
    
    if (userIndex !== -1) {
        // Actualizar contraseña
        USERS_DB[userIndex].password = newPassword;
        
        // Guardar en localStorage para persistir el cambio
        try {
            localStorage.setItem('USERS_DB', JSON.stringify(USERS_DB));
        } catch (e) {
            console.log('No se pudo guardar en localStorage');
        }
        
        return true;
    }
    
    return false;
}

// Función para cargar base de datos desde localStorage
function loadUsersFromStorage() {
    try {
        const storedUsers = localStorage.getItem('USERS_DB');
        if (storedUsers) {
            USERS_DB = JSON.parse(storedUsers);
        }
    } catch (e) {
        console.log('Error al cargar usuarios desde localStorage');
    }
}

// Función para limpiar token usado
function clearUsedToken(token) {
    try {
        const resetTokens = JSON.parse(localStorage.getItem('resetTokens') || '{}');
        delete resetTokens[token];
        localStorage.setItem('resetTokens', JSON.stringify(resetTokens));
    } catch (e) {
        console.log('Error al limpiar token:', e);
    }
}

// Función para manejar el estado del botón
function setButtonState(loading) {
    const btn = document.getElementById('resetBtn');
    const originalText = '🔐 Cambiar Contraseña';
    const loadingText = '🔄 Cambiando Contraseña...';
    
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

// Variables globales para el token y email
let currentToken = null;
let currentEmail = null;

// Función principal para resetear contraseña
function handlePasswordReset(e) {
    e.preventDefault(); // EVITA REDIRECCIÓN AUTOMÁTICA
    
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Si estamos en modo manual, obtener email del campo
    if (window.manualMode) {
        const manualEmail = document.getElementById('manualEmail').value.trim();
        if (!manualEmail) {
            showStatus('❌ Por favor ingresa tu email', true);
            return;
        }
        currentEmail = manualEmail;
        
        // En modo manual, saltamos la validación de token
        console.log('Modo manual activado para email:', currentEmail);
    } else {
        // Verificar que tenemos token y email válidos
        if (!currentToken || !currentEmail) {
            showStatus('❌ Error: Enlace inválido. Por favor, solicita un nuevo enlace.', true);
            return;
        }
        
        // Validar token una vez más
        const tokenValidation = validateResetToken(currentToken, currentEmail);
        if (!tokenValidation.valid) {
            showStatus('❌ ' + tokenValidation.message, true);
            return;
        }
    }
    
    // Validar contraseña
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
        showStatus('❌ Contraseña no cumple los requisitos: ' + passwordValidation.messages.join(', '), true);
        return;
    }
    
    // Verificar que las contraseñas coincidan
    if (newPassword !== confirmPassword) {
        showStatus('❌ Las contraseñas no coinciden', true);
        return;
    }
    
    // Mostrar estado de carga
    setButtonState(true);
    
    // Simular delay del servidor
    setTimeout(() => {
        // Actualizar contraseña en la base de datos
        const success = updateUserPassword(currentEmail, newPassword);
        
        if (success) {
            // Limpiar token usado solo si no estamos en modo manual
            if (!window.manualMode && currentToken) {
                clearUsedToken(currentToken);
            }
            
            showStatus(`✅ ¡Contraseña cambiada exitosamente para ${currentEmail}! Ya puedes usar tu nueva contraseña para iniciar sesión.`);
            
            // Limpiar formulario
            document.getElementById('resetForm').reset();
            
            // Deshabilitar formulario después del éxito
            setTimeout(() => {
                const btn = document.getElementById('resetBtn');
                btn.textContent = '✅ Contraseña Cambiada';
                btn.disabled = true;
                
                const newPasswordInput = document.getElementById('newPassword');
                const confirmPasswordInput = document.getElementById('confirmPassword');
                newPasswordInput.disabled = true;
                confirmPasswordInput.disabled = true;
                
                // Mostrar enlace al login
                const status = document.getElementById('status');
                status.innerHTML += '<br><br>🔗 <a href="login.html" style="color: #007bff; text-decoration: underline;">Ir al Login</a>';
            }, 1000);
            
        } else {
            showStatus('❌ Error al actualizar la contraseña. Usuario no encontrado.', true);
        }
        
        setButtonState(false);
    }, 2000);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Cargar usuarios desde localStorage al iniciar
    loadUsersFromStorage();
    
    // Obtener token y email de la URL
    currentToken = getUrlParameter('token');
    currentEmail = getUrlParameter('email');
    
    // Si no hay token/email en la URL, usar modo de desarrollo/prueba
    if (!currentToken || !currentEmail) {
        showStatus('⚠️ Acceso directo detectado. Ingresa el email manualmente o usa el enlace del correo.', true);
        
        // Agregar campo de email manual para modo desarrollo
        const form = document.getElementById('resetForm');
        const emailGroup = document.createElement('div');
        emailGroup.className = 'form-group';
        emailGroup.innerHTML = `
            <label for="manualEmail">📧 Email (requerido):</label>
            <input type="email" id="manualEmail" name="manualEmail" required placeholder="tu@email.com">
        `;
        form.insertBefore(emailGroup, form.firstChild);
        
        // Modo manual habilitado
        window.manualMode = true;
        return;
    }
    
    // Validar token
    const tokenValidation = validateResetToken(currentToken, decodeURIComponent(currentEmail));
    if (!tokenValidation.valid) {
        showStatus('❌ ' + tokenValidation.message + ' Por favor, solicita un nuevo enlace.', true);
        return;
    }
    
    // Actualizar email decodificado
    currentEmail = decodeURIComponent(currentEmail);
    
    // Configurar formulario
    const resetForm = document.getElementById('resetForm');
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (resetForm) {
        resetForm.addEventListener('submit', handlePasswordReset);
    }
    
    // Event listeners para validación en tiempo real
    if (newPasswordInput) {
        newPasswordInput.addEventListener('input', function() {
            updatePasswordStrength(this.value);
            updatePasswordMatch(this.value, confirmPasswordInput.value);
        });
    }
    
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            updatePasswordMatch(newPasswordInput.value, this.value);
        });
    }
    
    // Mostrar información del usuario
    showStatus(`📧 Cambiando contraseña para: ${currentEmail}`);
});

// Función para debug
function debugPasswordReset() {
    console.log('=== DEBUG PASSWORD RESET ===');
    console.log('Current Token:', currentToken);
    console.log('Current Email:', currentEmail);
    console.log('Reset Tokens:', JSON.parse(localStorage.getItem('resetTokens') || '{}'));
    console.log('Current Users DB:', USERS_DB);
    console.log('============================');
}

// Exponer función de debug globalmente
window.debugPasswordReset = debugPasswordReset;