// Script principal para Frutería Manolo
document.addEventListener('DOMContentLoaded', function() {
    // Cargar componentes dinámicamente
    loadComponents();
    
    // Una vez cargados los componentes, inicializar funcionalidades
    setTimeout(() => {
        initSmoothScrolling();
        initContactForm();
        initScrollAnimations();
        initCallButton();
        initAuthSystem();
    }, 500);
});

// Cargar componentes HTML dinámicamente
async function loadComponents() {
    const app = document.getElementById('app');
    if (!app) return;
    
    const components = [
        'components/header.html',
        'components/hero.html',
        'components/products.html',
        'components/benefits.html',
        'components/promotions.html',
        'components/contact.html',
        'components/footer.html',
        'components/auth-modals.html'
    ];
    
    for (const component of components) {
        try {
            // Agregar timestamp para evitar caché
            const timestamp = new Date().getTime();
            const response = await fetch(`${component}?t=${timestamp}`);
            const html = await response.text();
            app.innerHTML += html;
        } catch (error) {
            console.error(`Error loading component ${component}:`, error);
        }
    }
}

// Smooth scrolling para enlaces de navegación
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            
            if (target) {
                target.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Manejo del formulario de contacto
function initContactForm() {
    const form = document.querySelector('#contactForm');
    
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Check if user is authenticated
            if (!currentUser) {
                showNotification('Debes iniciar sesión para enviar un mensaje', 'error', '#contactForm');
                document.getElementById('authRequired').classList.remove('hidden');
                return;
            }
            
            // Get form data
            const message = document.getElementById('contactMessage').value;
            
            // Get user data from currentUser or form fields
            let name, email;
            if (currentUser) {
                name = currentUser.name || '';
                email = currentUser.email || '';
            } else {
                name = document.getElementById('contactName').value;
                email = document.getElementById('contactEmail').value;
            }
            
            // Validation
            if (currentUser) {
                // Usuario autenticado - solo validar mensaje
                if (!message) {
                    showNotification('Por favor escribe un mensaje', 'error', '#contactMessage');
                    return;
                }
            } else {
                // Usuario no autenticado - validar todos los campos
                if (!name || !email || !message) {
                    showNotification('Por favor completa todos los campos', 'error', '#contactForm');
                    return;
                }
            }
            
            try {
                // Send to backend
                const token = localStorage.getItem('authToken');
                const response = await fetch('http://localhost:3001/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ name, email, message })
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    showNotification('¡Mensaje enviado correctamente! Te responderemos pronto.', 'success');
                    form.reset();
                } else {
                    showNotification(data.error || 'Error al enviar el mensaje', 'error');
                }
            } catch (error) {
                console.error('Contact form error:', error);
                showNotification('Error de conexión. Intenta más tarde.', 'error');
            }
        });
    }
    
    // Update contact form UI based on auth status
    updateContactFormUI();
}

function updateContactFormUI() {
    const authRequired = document.getElementById('authRequired');
    const nameField = document.getElementById('nameField');
    const emailField = document.getElementById('emailField');
    const contactName = document.getElementById('contactName');
    const contactEmail = document.getElementById('contactEmail');
    
    console.log('updateContactFormUI - currentUser:', currentUser);
    
    if (currentUser) {
        // User is logged in - hide auth message and pre-fill data
        console.log('Ocultando campos de nombre y email');
        if (authRequired) authRequired.classList.add('hidden');
        if (nameField) nameField.classList.add('hidden');
        if (emailField) emailField.classList.add('hidden');
        
        // Pre-fill with user data if available
        if (contactName && currentUser.name) {
            contactName.value = currentUser.name;
        }
        if (contactEmail && currentUser.email) {
            contactEmail.value = currentUser.email;
        }
    } else {
        // User is not logged in - show auth message
        console.log('Mostrando campos de nombre y email');
        if (authRequired) authRequired.classList.remove('hidden');
        if (nameField) nameField.classList.remove('hidden');
        if (emailField) emailField.classList.remove('hidden');
    }
}

// Animaciones al hacer scroll
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);
    
    // Observar elementos para animar
    const animateElements = document.querySelectorAll('.product-card, section > div');
    animateElements.forEach(el => observer.observe(el));
}

// Botón de llamada telefónica
function initCallButton() {
    const callButtons = document.querySelectorAll('.bg-green-600');
    
    callButtons.forEach(button => {
        if (button.textContent.includes('Llamar')) {
            button.addEventListener('click', function() {
                // Número de teléfono (reemplazar con el real)
                const phoneNumber = '+5712345678';
                window.location.href = `tel:${phoneNumber}`;
            });
        }
    });
}

// Sistema de notificaciones
function showNotification(message, type = 'info', scrollToElement = null) {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-6 px-6 py-3 rounded-lg text-white z-50 fade-in cursor-pointer transition-all hover:scale-105 ${
        type === 'success' ? 'bg-green-600' : 
        type === 'error' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
    }`;
    notification.textContent = message;
    
    // Si es error y hay un elemento al que hacer scroll, hacerlo clickeable
    if (type === 'error' && scrollToElement) {
        notification.style.cursor = 'pointer';
        notification.addEventListener('click', () => {
            const element = document.querySelector(scrollToElement);
            if (element) {
                element.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
                // Resaltar el campo
                element.classList.add('ring-2', 'ring-red-500', 'ring-offset-2');
                setTimeout(() => {
                    element.classList.remove('ring-2', 'ring-red-500', 'ring-offset-2');
                }, 2000);
            }
        });
        
        // Agregar indicador visual de que es clickeable
        const indicator = document.createElement('span');
        indicator.className = 'ml-2 text-xs opacity-75';
        indicator.textContent = '(click para ir al formulario)';
        notification.appendChild(indicator);
    }
    
    // Agregar al DOM
    document.body.appendChild(notification);
    
    // Remover después de 5 segundos para errores (más tiempo para poder hacer clic)
    const timeout = type === 'error' ? 5000 : 3000;
    setTimeout(() => {
        notification.remove();
    }, timeout);
}

// Función para WhatsApp (puedes usarla en botones de WhatsApp)
function openWhatsApp(phoneNumber, message = '') {
    const url = `https://wa.me/${phoneNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}

// Función para compartir en redes sociales
function shareOnSocial(platform, url, title) {
    const shareUrls = {
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
        whatsapp: `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`
    };
    
    if (shareUrls[platform]) {
        window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
}

// Validación de formulario en tiempo real
function initFormValidation() {
    const inputs = document.querySelectorAll('input, textarea');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
    });
}

function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    
    // Validación básica según el tipo
    if (field.type === 'email') {
        isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    } else if (field.type === 'text') {
        isValid = value.length >= 2;
    } else if (field.tagName === 'TEXTAREA') {
        isValid = value.length >= 10;
    }
    
    // Aplicar estilos de validación
    if (!isValid && value) {
        field.classList.add('border-red-500');
        field.classList.remove('border-green-500');
    } else if (isValid && value) {
        field.classList.add('border-green-500');
        field.classList.remove('border-red-500');
    } else {
        field.classList.remove('border-red-500', 'border-green-500');
    }
    
    return isValid;
}

// Sistema de Autenticación
let currentUser = null;

function initAuthSystem() {
    // Check if user is logged in
    checkAuthStatus();
    
    // User menu toggle
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userDropdown = document.getElementById('userDropdown');
    
    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.classList.toggle('hidden');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function() {
            userDropdown.classList.add('hidden');
        });
        
        userDropdown.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }
    
    // Check for Google OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    if (token) {
        localStorage.setItem('authToken', token);
        window.history.replaceState({}, document.title, window.location.pathname);
        checkAuthStatus();
    }
}

async function checkAuthStatus() {
    const token = localStorage.getItem('authToken');
    if (token) {
        try {
            const response = await fetch('http://localhost:3001/auth/user', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                currentUser = data.user;
                updateUserUI();
            } else {
                localStorage.removeItem('authToken');
                currentUser = null;
                updateUserUI();
            }
        } catch (error) {
            console.error('Error checking auth status:', error);
            localStorage.removeItem('authToken');
            currentUser = null;
            updateUserUI();
        }
    } else {
        updateUserUI();
    }
}

function updateUserUI() {
    const userName = document.getElementById('userName');
    const userEmail = document.getElementById('userEmail');
    const userInfo = document.getElementById('userInfo');
    const authButtons = document.getElementById('authButtons');
    const userActions = document.getElementById('userActions');
    
    if (currentUser) {
        // User is logged in
        if (userName) userName.textContent = currentUser.name || 'Mi Cuenta';
        if (userEmail) userEmail.textContent = currentUser.email;
        if (userInfo) userInfo.classList.remove('hidden');
        if (authButtons) authButtons.classList.add('hidden');
        if (userActions) userActions.classList.remove('hidden');
    } else {
        // User is not logged in
        if (userName) userName.textContent = 'Mi Cuenta';
        if (userInfo) userInfo.classList.add('hidden');
        if (authButtons) authButtons.classList.remove('hidden');
        if (userActions) userActions.classList.add('hidden');
    }
    
    // Update contact form UI
    updateContactFormUI();
}

function showLoginModal() {
    document.getElementById('authOverlay').classList.remove('hidden');
    document.getElementById('loginModal').classList.remove('hidden');
    document.getElementById('registerModal').classList.add('hidden');
}

function showRegisterModal() {
    document.getElementById('authOverlay').classList.remove('hidden');
    document.getElementById('registerModal').classList.remove('hidden');
    document.getElementById('loginModal').classList.add('hidden');
}

function closeAuthModals() {
    document.getElementById('authOverlay').classList.add('hidden');
    document.getElementById('loginModal').classList.add('hidden');
    document.getElementById('registerModal').classList.add('hidden');
}

function switchToRegister() {
    document.getElementById('loginModal').classList.add('hidden');
    document.getElementById('registerModal').classList.remove('hidden');
}

function switchToLogin() {
    document.getElementById('registerModal').classList.add('hidden');
    document.getElementById('loginModal').classList.remove('hidden');
}

async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch('http://localhost:3001/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('authToken', data.token);
            currentUser = data.user;
            updateUserUI();
            closeAuthModals();
            showNotification('¡Sesión iniciada correctamente!', 'success');
            
            // Clear form
            document.getElementById('loginForm').reset();
        } else {
            showNotification(data.error || 'Error al iniciar sesión', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Error de conexión', 'error');
    }
}

async function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    try {
        const response = await fetch('http://localhost:3001/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('authToken', data.token);
            currentUser = data.user;
            updateUserUI();
            closeAuthModals();
            showNotification('¡Registro completado correctamente!', 'success');
            
            // Clear form
            document.getElementById('registerForm').reset();
        } else {
            showNotification(data.error || 'Error al registrarse', 'error');
        }
    } catch (error) {
        console.error('Register error:', error);
        showNotification('Error de conexión', 'error');
    }
}

function loginWithGoogle() {
    window.location.href = 'http://localhost:3001/auth/google';
}

async function logout() {
    const token = localStorage.getItem('authToken');
    
    try {
        await fetch('http://localhost:3001/auth/logout', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
    } catch (error) {
        console.error('Logout error:', error);
    }
    
    localStorage.removeItem('authToken');
    currentUser = null;
    updateUserUI();
    showNotification('Sesión cerrada correctamente', 'success');
}
