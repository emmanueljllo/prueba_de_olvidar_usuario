// Base de datos simulada de usuarios (en producción usarías una base de datos real)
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

// Función para cargar usuarios desde localStorage
function loadUsersFromStorage() {
    try {
        const storedUsers = localStorage.getItem('USERS_DB');
        if (storedUsers) {
            USERS_DB = JSON.parse(storedUsers);
            console.log(' Usuarios cargados desde localStorage');
        }
    } catch (e) {
        console.log('Error al cargar usuarios desde localStorage');
    }
}

// Función para mostrar mensajes de estado
function showStatus(message, isError = false) {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = `status ${isError ? 'error' : 'success'} show`;
    
    setTimeout(() => {
        status.classList.remove('show');
    }, 5000);
}

// Función para validar email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Función para validar formulario
function validateForm(email, password) {
    if (!email || !password) {
        showStatus(' Por favor completa todos los campos', true);
        return false;
    }
    
    if (!validateEmail(email)) {
        showStatus(' Email no válido', true);
        return false;
    }
    
    if (password.length < 6) {
        showStatus(' La contraseña debe tener al menos 6 caracteres', true);
        return false;
    }
    
    return true;
}

// Función para autenticar usuario
function authenticateUser(email, password) {
    return new Promise((resolve, reject) => {
        // Simular delay de red
        setTimeout(() => {
            const user = USERS_DB.find(u => 
                u.email.toLowerCase() === email.toLowerCase() && 
                u.password === password
            );
            
            if (user) {
                resolve(user);
            } else {
                reject(new Error('Email o contraseña incorrectos'));
            }
        }, 1500); // 1.5 segundos de delay para simular servidor
    });
}

// Función para guardar sesión del usuario
function saveUserSession(user, remember) {
    const sessionData = {
        email: user.email,
        name: user.name,
        loginTime: new Date().toISOString()
    };
    
    if (remember) {
        // Guardar en localStorage para recordar
        try {
            localStorage.setItem('userSession', JSON.stringify(sessionData));
        } catch (e) {
            console.log('LocalStorage no disponible');
        }
    } else {
        // Guardar solo en sessionStorage
        try {
            sessionStorage.setItem('userSession', JSON.stringify(sessionData));
        } catch (e) {
            console.log('SessionStorage no disponible');
        }
    }
}

// Función para manejar el estado del botón
function setButtonState(loading) {
    const btn = document.getElementById('loginBtn');
    const originalText = ' Iniciar Sesión';
    const loadingText = 'Iniciando Sesión...';
    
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

// Función para toggle de contraseña
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.getElementById('togglePassword');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.textContent = ' Ocultar';
    } else {
        passwordInput.type = 'password';
        toggleBtn.textContent = ' Mostrar';
    }
}

// Función principal del login
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    
    // Validar formulario
    if (!validateForm(email, password)) {
        return;
    }
    
    // Mostrar estado de carga
    setButtonState(true);
    
    // Autenticar usuario
    authenticateUser(email, password)
        .then((user) => {
            showStatus(` ¡Bienvenido ${user.name}!`);
            
            // Guardar sesión
            saveUserSession(user, remember);
            
            // Redireccionar después de 2 segundos
            setTimeout(() => {
                window.location.href = 'dashboard.html'; // Cambia por tu página principal
            }, 2000);
        })
        .catch((error) => {
            showStatus(' ' + error.message, true);
            
            // Limpiar contraseña en caso de error
            document.getElementById('password').value = '';
        })
        .finally(() => {
            setButtonState(false);
        });
}

// Función para login social (simulado)
function handleSocialLogin(provider) {
    showStatus(` Conectando con ${provider}...`);
    
    // Simular autenticación social
    setTimeout(() => {
        showStatus('Login social no implementado aún', true);
    }, 1500);
}

// Función para verificar sesión existente
function checkExistingSession() {
    let sessionData = null;
    
    // Verificar localStorage primero
    try {
        const stored = localStorage.getItem('userSession');
        if (stored) {
            sessionData = JSON.parse(stored);
        }
    } catch (e) {
        console.log('Error al leer localStorage');
    }
    
    // Si no hay en localStorage, verificar sessionStorage
    if (!sessionData) {
        try {
            const stored = sessionStorage.getItem('userSession');
            if (stored) {
                sessionData = JSON.parse(stored);
            }
        } catch (e) {
            console.log('Error al leer sessionStorage');
        }
    }
    
    if (sessionData) {
        // Usuario ya tiene sesión activa
        showStatus(`¡Hola de nuevo ${sessionData.name}!`);
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
        
        return true;
    }
    
    return false;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Cargar usuarios desde localStorage al iniciar
    loadUsersFromStorage();
    
    // Verificar si ya hay una sesión activa
    if (checkExistingSession()) {
        return; // No configurar el formulario si ya hay sesión
    }
    
    // Configurar formulario de login
    const loginForm = document.getElementById('loginForm');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const googleBtn = document.querySelector('.btn-google');
    const facebookBtn = document.querySelector('.btn-facebook');
    
    // Event listener del formulario
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Event listener para toggle de contraseña
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', togglePassword);
    }
    
    // Event listeners para login social
    if (googleBtn) {
        googleBtn.addEventListener('click', () => handleSocialLogin('Google'));
    }
    
    if (facebookBtn) {
        facebookBtn.addEventListener('click', () => handleSocialLogin('Facebook'));
    }
    
    // Validación en tiempo real
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            const email = this.value.trim();
            if (email && !validateEmail(email)) {
                this.style.borderColor = '#f44336';
            } else if (email) {
                this.style.borderColor = '#4caf50';
            }
        });
        
        emailInput.addEventListener('input', function() {
            this.style.borderColor = '';
        });
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            this.style.borderColor = '';
        });
    }
});

// Función para logout (usar en otras páginas)
function logout() {
    try {
        localStorage.removeItem('userSession');
        sessionStorage.removeItem('userSession');
    } catch (e) {
        console.log('Error al limpiar sesión');
    }
    
    window.location.href = 'login.html';
}

// Función para obtener usuario actual (usar en otras páginas)
function getCurrentUser() {
    let sessionData = null;
    
    try {
        const stored = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
        if (stored) {
            sessionData = JSON.parse(stored);
        }
    } catch (e) {
        console.log('Error al leer sesión');
    }
    
    return sessionData;
}

// Función para debug
function debugLogin() {
    console.log('=== DEBUG LOGIN ===');
    console.log('Usuarios disponibles:');
    USERS_DB.forEach(user => {
        console.log(`Email: ${user.email}, Password: ${user.password}`);
    });
    console.log('Sesión actual:', getCurrentUser());
    console.log('==================');
}

// Exponer funciones globalmente para uso en otras páginas
window.logout = logout;
window.getCurrentUser = getCurrentUser;
window.debugLogin = debugLogin;