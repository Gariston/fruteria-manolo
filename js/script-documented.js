/**
 * @fileoverview Main application script for Frutería Manolo
 * Handles dynamic component loading, authentication, and user interactions
 * @author Frutería Manolo Team
 * @version 1.0.0
 */

// Global variables for authentication state
/** @type {Object|null} Current authenticated user object */
let currentUser = null;

/**
 * Initialize application when DOM is fully loaded
 * Sets up component loading and initializes all application modules
 * @listens DOMContentLoaded
 */
document.addEventListener('DOMContentLoaded', function() {
    // Load components dynamically
    loadComponents();
    
    // Initialize functionality after components are loaded
    setTimeout(() => {
        initSmoothScrolling();
        initContactForm();
        initScrollAnimations();
        initCallButton();
        initAuthSystem();
    }, 500);
});

/**
 * Dynamically loads HTML components into the application
 * @async
 * @returns {Promise<void>} Resolves when all components are loaded
 * @throws {Error} When component loading fails
 */
async function loadComponents() {
    const app = document.getElementById('app');
    if (!app) return;
    
    /** @type {string[]} Array of component file paths */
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
            // Add timestamp to prevent caching
            const timestamp = new Date().getTime();
            const response = await fetch(`${component}?t=${timestamp}`);
            const html = await response.text();
            app.innerHTML += html;
        } catch (error) {
            console.error(`Error loading component ${component}:`, error);
        }
    }
}

/**
 * Initializes smooth scrolling for navigation links
 * Adds click event listeners to anchor links with hash hrefs
 */
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * Initializes contact form functionality
 * Handles form submission, validation, and email sending
 * @listens submit on #contactForm
 */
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
                // Authenticated user - only validate message
                if (!message) {
                    showNotification('Por favor escribe un mensaje', 'error', '#contactMessage');
                    return;
                }
            } else {
                // Non-authenticated user - validate all fields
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

/**
 * Updates contact form UI based on authentication status
 * Shows/hides fields and pre-fills data for authenticated users
 */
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

/**
 * Initializes scroll animations for elements
 * Uses Intersection Observer to add fade-in animations
 */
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
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll('.product-card, section > div');
    animateElements.forEach(el => observer.observe(el));
}

/**
 * Initializes call button functionality
 * Handles phone call button clicks
 */
function initCallButton() {
    const callButtons = document.querySelectorAll('.bg-green-600');
    
    callButtons.forEach(button => {
        if (button.textContent.includes('Llamar')) {
            button.addEventListener('click', function() {
                // Phone number (replace with real number)
                const phoneNumber = '+5712345678';
                window.location.href = `tel:${phoneNumber}`;
            });
        }
    });
}

/**
 * Authentication system initialization
 * Checks for existing authentication and sets up UI
 */
function initAuthSystem() {
    checkAuthStatus();
    setupAuthEventListeners();
}

/**
 * Checks current authentication status
 * Validates stored token and updates UI accordingly
 * @async
 */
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
            }
        } catch (error) {
            console.error('Auth check error:', error);
            localStorage.removeItem('authToken');
            currentUser = null;
        }
    }
    
    updateUserUI();
}

/**
 * Updates user interface based on authentication status
 * Shows/hides authentication-related UI elements
 */
function updateUserUI() {
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userName = document.getElementById('userName');
    const userInfo = document.getElementById('userInfo');
    const authButtons = document.getElementById('authButtons');
    const userActions = document.getElementById('userActions');
    
    if (currentUser) {
        // User is authenticated
        if (userName) userName.textContent = currentUser.name || 'Mi Cuenta';
        if (userInfo) {
            userInfo.classList.remove('hidden');
            document.getElementById('userEmail').textContent = currentUser.email;
        }
        if (authButtons) authButtons.classList.add('hidden');
        if (userActions) userActions.classList.remove('hidden');
    } else {
        // User is not authenticated
        if (userName) userName.textContent = 'Mi Cuenta';
        if (userInfo) userInfo.classList.add('hidden');
        if (authButtons) authButtons.classList.remove('hidden');
        if (userActions) userActions.classList.add('hidden');
    }
    
    // Update contact form UI
    updateContactFormUI();
}

/**
 * Sets up authentication event listeners
 * Handles modal interactions and form submissions
 */
function setupAuthEventListeners() {
    // User menu dropdown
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
    
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(button => {
        button.addEventListener('click', closeAuthModals);
    });
    
    // Modal background clicks
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeAuthModals();
            }
        });
    });
    
    // Form submissions
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

/**
 * Shows login modal
 * Hides other modals and displays login form
 */
function showLoginModal() {
    document.getElementById('loginModal').classList.remove('hidden');
    document.getElementById('registerModal').classList.add('hidden');
}

/**
 * Shows registration modal
 * Hides other modals and displays registration form
 */
function showRegisterModal() {
    document.getElementById('registerModal').classList.remove('hidden');
    document.getElementById('loginModal').classList.add('hidden');
}

/**
 * Closes all authentication modals
 * Resets form fields and clears error messages
 */
function closeAuthModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.add('hidden');
    });
    
    // Reset forms
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) loginForm.reset();
    if (registerForm) registerForm.reset();
    
    // Clear error messages
    document.querySelectorAll('.error-message').forEach(error => {
        error.remove();
    });
}

/**
 * Switches from login to registration modal
 */
function switchToRegister() {
    showRegisterModal();
}

/**
 * Switches from registration to login modal
 */
function switchToLogin() {
    showLoginModal();
}

/**
 * Handles user login
 * Validates credentials and authenticates user
 * @async
 * @param {Event} e - Form submission event
 * @listens submit on #loginForm
 */
async function handleLogin(e) {
    e.preventDefault();
    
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
        } else {
            showNotification(data.error || 'Error al iniciar sesión', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Error de conexión. Intenta más tarde.', 'error');
    }
}

/**
 * Handles user registration
 * Creates new user account and authenticates
 * @async
 * @param {Event} e - Form submission event
 * @listens submit on #registerForm
 */
async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    // Validation
    if (password !== confirmPassword) {
        showNotification('Las contraseñas no coinciden', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }
    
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
            showNotification('¡Cuenta creada correctamente!', 'success');
        } else {
            showNotification(data.error || 'Error al crear cuenta', 'error');
        }
    } catch (error) {
        console.error('Register error:', error);
        showNotification('Error de conexión. Intenta más tarde.', 'error');
    }
}

/**
 * Initiates Google OAuth login
 * Redirects user to Google authentication
 */
function loginWithGoogle() {
    window.location.href = 'http://localhost:3001/auth/google';
}

/**
 * Handles user logout
 * Clears authentication state and updates UI
 * @async
 */
async function logout() {
    try {
        const token = localStorage.getItem('authToken');
        if (token) {
            await fetch('http://localhost:3001/auth/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
        }
    } catch (error) {
        console.error('Logout error:', error);
    }
    
    localStorage.removeItem('authToken');
    currentUser = null;
    updateUserUI();
    showNotification('Sesión cerrada correctamente', 'success');
}

/**
 * Shows notification message to user
 * Creates and displays a notification with specified type and behavior
 * @param {string} message - Notification message text
 * @param {string} [type='info'] - Notification type ('info', 'success', 'error')
 * @param {string} [scrollToElement=null] - CSS selector for element to scroll to on click (error notifications only)
 */
function showNotification(message, type = 'info', scrollToElement = null) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-6 px-6 py-3 rounded-lg text-white z-50 fade-in cursor-pointer transition-all hover:scale-105 ${
        type === 'success' ? 'bg-green-600' : 
        type === 'error' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
    }`;
    notification.textContent = message;
    
    // If error and has scroll target, make it clickable
    if (type === 'error' && scrollToElement) {
        notification.style.cursor = 'pointer';
        notification.addEventListener('click', () => {
            const element = document.querySelector(scrollToElement);
            if (element) {
                element.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
                // Highlight field
                element.classList.add('ring-2', 'ring-red-500', 'ring-offset-2');
                setTimeout(() => {
                    element.classList.remove('ring-2', 'ring-red-500', 'ring-offset-2');
                }, 2000);
            }
        });
        
        // Add visual indicator
        const indicator = document.createElement('span');
        indicator.className = 'ml-2 text-xs opacity-75';
        indicator.textContent = '(click para ir al formulario)';
        notification.appendChild(indicator);
    }
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Remove after timeout (longer for errors to allow clicking)
    const timeout = type === 'error' ? 5000 : 3000;
    setTimeout(() => {
        notification.remove();
    }, timeout);
}

/**
 * Opens WhatsApp with pre-filled message
 * @param {string} phoneNumber - Phone number to contact
 * @param {string} [message=''] - Pre-filled message
 */
function openWhatsApp(phoneNumber, message = '') {
    const url = `https://wa.me/${phoneNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}

/**
 * Shares content on social media platforms
 * @param {string} platform - Social media platform ('facebook', 'twitter', 'linkedin')
 * @param {string} url - URL to share
 * @param {string} title - Title for the share
 */
function shareOnSocial(platform, url, title) {
    const shareUrls = {
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
    };
    
    window.open(shareUrls[platform], '_blank', 'width=600,height=400');
}

// Export functions for external use if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        loadComponents,
        showNotification,
        openWhatsApp,
        shareOnSocial,
        loginWithGoogle,
        logout
    };
}
