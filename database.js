const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, 'portfolio.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDB();
    }
});

function initDB() {
    db.serialize(() => {
        // Users table for Admin
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT
        )`);

        // Insert default admin if not exists (username: mazen, password: password123)
        db.get("SELECT * FROM users WHERE username = 'mazen'", async (err, row) => {
            if (!row) {
                const hash = await bcrypt.hash('password123', 10);
                db.run("INSERT INTO users (username, password) VALUES (?, ?)", ['mazen', hash]);
            }
        });

        // Profile details
        db.run(`CREATE TABLE IF NOT EXISTS profile (
            id INTEGER PRIMARY KEY DEFAULT 1,
            name TEXT,
            title TEXT,
            about TEXT,
            email TEXT,
            phone TEXT,
            location TEXT,
            github TEXT,
            linkedin TEXT
        )`);

        // Insert default profile
        db.get("SELECT * FROM profile WHERE id = 1", (err, row) => {
            if (!row) {
                db.run(`INSERT INTO profile (id, name, title, about, email, phone, location, github, linkedin) 
                        VALUES (1, 'Mazen Maher', 'Future Ready Developer', 'I am a visionary student with a passion for web development and AI.', 'mazen@example.com', '+20 10000000', 'Egypt', '#', '#')`);
            }
        });

        // Skills (Arsenal) table
        db.run(`CREATE TABLE IF NOT EXISTS skills (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT,
            name TEXT,
            proficiency INTEGER
        )`);

        // Projects table
        db.run(`CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            description TEXT,
            tech_stack TEXT,
            link TEXT,
            image_url TEXT
        )`);

        // Messages table
        db.run(`CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT,
            message TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    });
}

module.exports = db;
