const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, process.env.DB_PATH || 'database.sqlite');

let db;

// Initialize database
function initDatabase() {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) {
                reject(err);
                return;
            }
            console.log('Conectado a la base de datos SQLite');
            
            // Create users table
            db.run(`
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    password TEXT,
                    google_id TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => {
                if (err) {
                    reject(err);
                    return;
                }
                console.log('Tabla de usuarios creada o verificada');
                resolve();
            });
        });
    });
}

// Register new user
function registerUser(userData) {
    return new Promise((resolve, reject) => {
        const { name, email, password, googleId } = userData;
        
        db.run(
            'INSERT INTO users (name, email, password, google_id) VALUES (?, ?, ?, ?)',
            [name, email, password, googleId],
            function(err) {
                if (err) {
                    reject(err);
                    return;
                }
                resolve({ id: this.lastID, name, email, googleId });
            }
        );
    });
}

// Get user by email
function getUserByEmail(email) {
    return new Promise((resolve, reject) => {
        db.get(
            'SELECT * FROM users WHERE email = ?',
            [email],
            (err, row) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(row);
            }
        );
    });
}

// Get user by ID
function getUserById(id) {
    return new Promise((resolve, reject) => {
        db.get(
            'SELECT id, name, email, google_id FROM users WHERE id = ?',
            [id],
            (err, row) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(row);
            }
        );
    });
}

// Close database connection
function closeDatabase() {
    if (db) {
        db.close((err) => {
            if (err) {
                console.error(err.message);
            } else {
                console.log('Base de datos cerrada');
            }
        });
    }
}

module.exports = {
    initDatabase,
    registerUser,
    getUserByEmail,
    getUserById,
    closeDatabase
};
