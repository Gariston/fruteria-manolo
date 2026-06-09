const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Importación de módulos
const { initDatabase, registerUser, getUserByEmail, getUserById } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:8000',
    credentials: true
}));
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Session configuration
app.use(session({
    secret: process.env.JWT_SECRET || 'fallback_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// Passport initialization
app.use(passport.initialize());
app.use(passport.session());

// Passport Google Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.CALLBACK_URL
},
async (accessToken, refreshToken, profile, done) => {
    try {
        let user = await getUserByEmail(profile.emails[0].value);
        
        if (!user) {
            user = await registerUser({
                email: profile.emails[0].value,
                name: profile.displayName,
                password: null,
                googleId: profile.id
            });
        }
        
        return done(null, user);
    } catch (error) {
        return done(error, null);
    }
}));

// Passport Local Strategy
passport.use(new LocalStrategy(
    async (email, password, done) => {
        try {
            const user = await getUserByEmail(email);
            
            if (!user || !user.password) {
                return done(null, false, { message: 'Usuario no encontrado o usa Google OAuth' });
            }
            
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return done(null, false, { message: 'Contraseña incorrecta' });
            }
            
            return done(null, user);
        } catch (error) {
            return done(error);
        }
    }
));

// Serialize/deserialize user
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
    try {
        const user = await getUserById(id);
        done(null, user);
    } catch (error) {
        done(error);
    }
});

// Middleware to check if user is authenticated
function isAuthenticated(req, res, next) {
    if (req.isAuthenticated() || req.headers.authorization) {
        return next();
    }
    res.status(401).json({ error: 'No autenticado' });
}

// Routes
app.get('/auth/user', (req, res) => {
    if (req.isAuthenticated()) {
        res.json({ user: req.user });
    } else if (req.headers.authorization) {
        try {
            const token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            res.json({ user: decoded });
        } catch (error) {
            res.status(401).json({ error: 'Token inválido' });
        }
    } else {
        res.status(401).json({ error: 'No autenticado' });
    }
});

// Google OAuth routes
app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

app.get('/auth/google/callback', 
    passport.authenticate('google', { failureRedirect: '/login' }),
    (req, res) => {
        const token = jwt.sign({ id: req.user.id, email: req.user.email }, process.env.JWT_SECRET);
        res.redirect(`${process.env.FRONTEND_URL}/Fruteria/?token=${token}`);
    }
);

// Local auth routes
app.post('/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        const existingUser = await getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: 'El usuario ya existe' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await registerUser({ name, email, password: hashedPassword });
        
        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET);
        
        res.json({ user: { id: user.id, name: user.name, email: user.email }, token });
    } catch (error) {
        res.status(500).json({ error: 'Error en el registro' });
    }
});

app.post('/auth/login', (req, res, next) => {
    console.log('=== INTENTO DE LOGIN ===');
    console.log('Body:', req.body);
    console.log('Headers:', req.headers);
    
    passport.authenticate('local', (err, user, info) => {
        if (err) {
            console.log('Error en passport.authenticate:', err);
            return next(err);
        }
        if (!user) {
            console.log('Usuario no encontrado o credenciales inválidas:', info);
            return res.status(401).json({ error: info ? info.message : 'Credenciales inválidas' });
        }
        
        console.log('Usuario autenticado correctamente:', user);
        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET);
        res.json({ user: { id: user.id, name: user.name, email: user.email }, token });
    })(req, res, next);
});

app.post('/auth/logout', (req, res) => {
    req.logout((err) => {
        if (err) return res.status(500).json({ error: 'Error al cerrar sesión' });
        res.json({ message: 'Sesión cerrada' });
    });
});

// Contact form route con simulación de envío
app.post('/contact', isAuthenticated, async (req, res) => {
    try {
        const { name, email, message } = req.body;
        
        console.log('=== MENSAJE DE CONTACTO RECIBIDO ===');
        console.log('Para:', process.env.EMAIL_USER);
        console.log('De:', email);
        console.log('Nombre:', name);
        console.log('Mensaje:', message);
        console.log('Fecha:', new Date().toLocaleString('es-ES'));
        console.log('=====================================');
        
        // Simular envío exitoso
        console.log('✅ Mensaje procesado correctamente (simulado)');
        console.log('📧 En un entorno real, este correo se enviaría a:', process.env.EMAIL_USER);
        
        res.json({ 
            message: 'Mensaje enviado correctamente',
            note: 'El mensaje ha sido procesado. En producción, se enviaría por email.'
        });
    } catch (error) {
        console.error('❌ Error al procesar mensaje:', error.message);
        res.status(500).json({ error: 'Error al enviar el mensaje: ' + error.message });
    }
});

// Initialize database and start server
initDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`✅ Servidor backend corriendo en http://localhost:${PORT}`);
        console.log(`🔧 Google OAuth: ${process.env.GOOGLE_CLIENT_ID ? '✅ Configurado' : '❌ No configurado'}`);
        console.log(`📧 Email: ⚠️ Simulado (para pruebas)`);
        console.log(`📧 Email destino: ${process.env.EMAIL_USER}`);
        console.log(`🚀 Listo para procesar mensajes!`);
        console.log(`\n📋 NOTA: Los mensajes se mostrarán en la consola, no se enviarán correos reales.`);
    });
}).catch(error => {
    console.error('❌ Error al iniciar la base de datos:', error);
});
