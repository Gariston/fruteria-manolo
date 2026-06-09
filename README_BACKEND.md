# Frutería Manolo - Sistema Completo con Autenticación y Envío de Correos

## 🚀 Configuración Rápida

### 1. Instalar Dependencias del Backend
```bash
npm install
```

### 2. Configurar Variables de Entorno
Edita el archivo `.env` con tus datos:

```env
# Configuración del Servidor
PORT=3001
NODE_ENV=development

# Base de Datos
DB_PATH=./database.sqlite

# JWT Secret (cambiar en producción)
JWT_SECRET=tu_secreto_super_secreto_aqui_cambiarlo_en_produccion

# Google OAuth (obtener en https://console.developers.google.com/)
GOOGLE_CLIENT_ID=tu_google_client_id_aqui
GOOGLE_CLIENT_SECRET=tu_google_client_secret_aqui
CALLBACK_URL=http://localhost:3001/auth/google/callback

# Configuración de Correo Gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_contraseña_de_aplicacion
EMAIL_FROM=Frutería Manolo <noreply@fruteriamanolo.com>

# URL del Frontend
FRONTEND_URL=http://localhost:8000
```

### 3. Configurar Google OAuth
1. Ve a [Google Cloud Console](https://console.developers.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita "Google+ API" y "Google Identity"
4. Crea credenciales de "OAuth 2.0 Client ID"
5. Agrega `http://localhost:3001/auth/google/callback` como URI de redirección autorizada
6. Copia el Client ID y Client Secret al archivo `.env`

### 4. Configurar Gmail para Envío de Correos
1. Habilita la verificación en dos pasos en tu cuenta Gmail
2. Ve a la configuración de seguridad y genera una "Contraseña de aplicación"
3. Usa esa contraseña en el campo `EMAIL_PASS` del archivo `.env`

### 5. Iniciar los Servidores

**Backend (autenticación y correos):**
```bash
npm start
# o para desarrollo:
npm run dev
```

**Frontend (servidor de archivos estáticos):**
```bash
python -m http.server 8000
```

## 🌐 Acceso a la Aplicación

- **Frontend:** http://localhost:8000/Fruteria/
- **Backend API:** http://localhost:3001

## 📋 Funcionalidades Implementadas

### ✅ Autenticación de Usuarios
- Registro e inicio de sesión local
- Autenticación con Google OAuth
- Gestión de sesiones con JWT
- Interfaz de usuario con menú desplegable

### ✅ Sistema de Contacto
- Formulario de contacto protegido (requiere autenticación)
- Envío real de correos electrónicos
- Confirmación automática al cliente
- Pre-llenado de datos para usuarios autenticados

### ✅ Base de Datos
- SQLite para simplicidad
- Almacenamiento seguro de contraseñas con bcrypt
- Gestión de usuarios locales y OAuth

## 🔧 Endpoints de la API

### Autenticación
- `POST /auth/register` - Registro de usuario
- `POST /auth/login` - Inicio de sesión
- `GET /auth/user` - Obtener datos del usuario actual
- `POST /auth/logout` - Cerrar sesión
- `GET /auth/google` - Iniciar OAuth con Google
- `GET /auth/google/callback` - Callback de Google OAuth

### Contacto
- `POST /contact` - Enviar mensaje de contacto (requiere autenticación)

## 🎯 Flujo de Usuario

1. **Visitante:** Ve el sitio pero no puede enviar mensajes
2. **Registro/Login:** Click en ícono de usuario → registrarse o iniciar sesión
3. **Autenticado:** Puede enviar mensajes del formulario de contacto
4. **Envío de Correo:** El mensaje llega al email del negocio y el cliente recibe confirmación

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt
- Tokens JWT para sesiones
- CORS configurado para el frontend
- Validación de inputs en frontend y backend
- Protección contra inyección SQL (parámetros preparados)

## 📧 Correos Enviados

**Al negocio:**
- Información completa del contacto
- Mensaje del cliente
- Timestamp del envío

**Al cliente:**
- Confirmación de recepción
- Copia de su mensaje
- Enlace de regreso al sitio

## 🚀 Despliegue

Para producción:
1. Cambiar `NODE_ENV=production`
2. Usar un JWT secreto fuerte
3. Configurar HTTPS
4. Usar base de datos PostgreSQL/MySQL
5. Configurar dominios reales en Google OAuth
6. Usar email transaccional (SendGrid, Mailgun, etc.)
