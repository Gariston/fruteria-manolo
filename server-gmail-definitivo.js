const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer');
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

// Configuración de Nodemailer - versión definitiva
let transporter;

async function createTransporter() {
    console.log('🔧 Configurando servicio de email...');
    console.log('📧 Email usuario:', process.env.EMAIL_USER);
    console.log('🔑 Contraseña configurada:', process.env.EMAIL_PASS ? 'Sí' : 'No');
    
    try {
        // Intentar configuración principal con service: gmail
        console.log('📦 Intentando configuración principal...');
        transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            debug: true, // Activar debug
            logger: true // Activar logger
        });
        
        // Verificar conexión
        await transporter.verify();
        console.log('✅ Conexión principal verificada correctamente');
        return true;
    } catch (error) {
        console.error('❌ Error en configuración principal:', error.message);
        
        // Intentar configuración alternativa 1
        console.log('🔄 Intentando configuración alternativa 1 (TLS)...');
        try {
            transporter = nodemailer.createTransport({
                host: 'smtp.gmail.com',
                port: 587,
                secure: false,
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                },
                tls: {
                    rejectUnauthorized: false
                },
                debug: true,
                logger: true
            });
            
            await transporter.verify();
            console.log('✅ Conexión alternativa 1 verificada correctamente');
            return true;
        } catch (altError1) {
            console.error('❌ Error en configuración alternativa 1:', altError1.message);
            
            // Intentar configuración alternativa 2 (SSL)
            console.log('🔄 Intentando configuración alternativa 2 (SSL)...');
            try {
                transporter = nodemailer.createTransport({
                    host: 'smtp.gmail.com',
                    port: 465,
                    secure: true,
                    auth: {
                        user: process.env.EMAIL_USER,
                        pass: process.env.EMAIL_PASS
                    },
                    tls: {
                        rejectUnauthorized: false
                    },
                    debug: true,
                    logger: true
                });
                
                await transporter.verify();
                console.log('✅ Conexión alternativa 2 verificada correctamente');
                return true;
            } catch (altError2) {
                console.error('❌ Error en configuración alternativa 2:', altError2.message);
                return false;
            }
        }
    }
}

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

// Contact form route con envío real y debug
app.post('/contact', isAuthenticated, async (req, res) => {
    try {
        const { name, email, message } = req.body;
        
        console.log('=== INTENTANDO ENVIAR CORREO ===');
        console.log('Para:', process.env.EMAIL_USER);
        console.log('De:', email);
        console.log('Nombre:', name);
        console.log('Mensaje:', message);
        
        // Crear transporter dinámico con el email del usuario
        let userTransporter;
        try {
            userTransporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: email, // Email del usuario autenticado
                    pass: process.env.EMAIL_PASS // Contraseña de aplicación del usuario
                },
                debug: true,
                logger: true
            });
            
            await userTransporter.verify();
            console.log('✅ Transporter del usuario verificado correctamente');
        } catch (error) {
            console.error('❌ Error creando transporter del usuario:', error.message);
            // Si falla, usar el transporter por defecto
            userTransporter = transporter;
        }
        
        // Email para el negocio (desde el usuario hacia ti)
        const mailOptions = {
            from: `${name} <${email}>`, // Desde el usuario
            to: process.env.EMAIL_USER, // Hacia tu cuenta
            subject: `Nuevo mensaje de contacto de ${name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #10b981;">Nuevo mensaje de contacto - Frutería Manolo</h2>
                    <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Nombre:</strong> ${name}</p>
                        <p><strong>Email:</strong> ${email}</p>
                        <p><strong>Mensaje:</strong></p>
                        <div style="background-color: white; padding: 15px; border-left: 4px solid #10b981; margin-top: 10px;">
                            ${message.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                    <div style="text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px;">
                        <p>Este mensaje fue enviado desde el formulario de contacto de Frutería Manolo</p>
                        <p>Fecha: ${new Date().toLocaleString('es-ES')}</p>
                    </div>
                </div>
            `
        };

        // Enviar correo
        console.log('📧 Enviando correo...');
        const result = await userTransporter.sendMail(mailOptions);
        console.log('✅ Email enviado al negocio:', result.messageId);
        
        // Email de confirmación para el cliente (opcional)
        try {
            const confirmationMailOptions = {
                from: process.env.EMAIL_FROM,
                to: email,
                subject: 'Gracias por contactar a Frutería Manolo',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #10b981;">Gracias por tu mensaje, ${name}!</h2>
                        <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <p>Hemos recibido tu mensaje y te responderemos lo antes posible.</p>
                        </div>
                        <div style="text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px;">
                            <p>Frutería Manolo - Frescura y Calidad en tu Barrio</p>
                            <p>Fecha: ${new Date().toLocaleString('es-ES')}</p>
                        </div>
                    </div>
                `
            };
            
            await transporter.sendMail(confirmationMailOptions);
            console.log('✅ Email de confirmación enviado al cliente');
        } catch (confirmError) {
            console.log('⚠️ Error enviando confirmación:', confirmError.message);
        }
        
        res.json({ message: 'Mensaje enviado correctamente' });
    } catch (error) {
        console.error('❌ Error al enviar email:', error.message);
        console.error('❌ Stack completo:', error.stack);
        res.status(500).json({ error: 'Error al enviar el mensaje: ' + error.message });
    }
});

// Initialize database and start server
initDatabase().then(async () => {
    const emailReady = await createTransporter();
    
    app.listen(PORT, () => {
        console.log(`✅ Servidor backend corriendo en http://localhost:${PORT}`);
        console.log(`🔧 Google OAuth: ${process.env.GOOGLE_CLIENT_ID ? '✅ Configurado' : '❌ No configurado'}`);
        console.log(`📧 Email: ${emailReady ? '✅ Configurado y listo' : '❌ Error en configuración'}`);
        console.log(`📧 Email destino: ${process.env.EMAIL_USER}`);
        console.log(`🚀 Listo para enviar correos reales!`);
    });
}).catch(error => {
    console.error('❌ Error al iniciar la base de datos:', error);
});
