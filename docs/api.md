# API Documentation

## Base URL
```
Development: http://localhost:3001
Production: https://api.fruteriamanolo.com
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2026-04-08T12:00:00.000Z"
  }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2026-04-08T12:00:00.000Z"
  }
}
```

#### Get Current User
```http
GET /auth/user
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "created_at": "2026-04-08T12:00:00.000Z"
}
```

#### Google OAuth
```http
GET /auth/google
```

Redirects to Google OAuth consent screen.

#### Google OAuth Callback
```http
GET /auth/google/callback?code=<authorization_code>
```

Redirects back to frontend with JWT token.

#### Logout
```http
POST /auth/logout
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

### Contact

#### Submit Contact Form
```http
POST /contact
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "I'm interested in your organic products"
}
```

**Response (200):**
```json
{
  "message": "Mensaje enviado correctamente"
}
```

**Response (401):**
```json
{
  "error": "Authentication required"
}
```

**Response (500):**
```json
{
  "error": "Error al enviar el mensaje: <error details>"
}
```

## Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Internal Server Error |

## Rate Limiting

API requests are limited to 100 requests per minute per IP address.

## Data Models

### User
```typescript
interface User {
  id: number;
  name: string;
  email: string;
  google_id?: string;
  created_at: string;
}
```

### Contact Message
```typescript
interface ContactMessage {
  name: string;
  email: string;
  message: string;
}
```

## Examples

### Using cURL

```bash
# Register
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"securepassword123"}'

# Login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"securepassword123"}'

# Get User Info
curl -X GET http://localhost:3001/auth/user \
  -H "Authorization: Bearer <your-token>"

# Submit Contact Form
curl -X POST http://localhost:3001/contact \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","message":"Hello"}'
```

### Using JavaScript (Fetch)

```javascript
// Login
const login = async (email, password) => {
  const response = await fetch('http://localhost:3001/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  return data.token;
};

// Submit Contact Form
const submitContact = async (token, name, email, message) => {
  const response = await fetch('http://localhost:3001/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ name, email, message })
  });
  return response.json();
};
```

### Using Python (Requests)

```python
import requests

# Login
def login(email, password):
    response = requests.post(
        'http://localhost:3001/auth/login',
        json={'email': email, 'password': password}
    )
    return response.json()['token']

# Submit Contact Form
def submit_contact(token, name, email, message):
    response = requests.post(
        'http://localhost:3001/contact',
        headers={'Authorization': f'Bearer {token}'},
        json={'name': name, 'email': email, 'message': message}
    )
    return response.json()
```
