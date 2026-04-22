const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');
const helmet = require('helmet');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'mazen-super-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set true if using HTTPS
}));

// Authentication Middleware
const requireAuth = (req, res, next) => {
    if (req.session.userId) {
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized' });
    }
};

// =======================
// PUBLIC API ENDPOINTS
// =======================

app.get('/api/profile', (req, res) => {
    db.get("SELECT * FROM profile WHERE id = 1", (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
    });
});

app.get('/api/skills', (req, res) => {
    db.all("SELECT * FROM skills", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/projects', (req, res) => {
    db.all("SELECT * FROM projects", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;
    db.run(`INSERT INTO messages (name, email, message) VALUES (?, ?, ?)`,
        [name, email, message], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: "Message sent successfully" });
        });
});

// =======================
// ADMIN AUTH ENDPOINTS
// =======================

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(401).json({ error: "Invalid credentials" });

        const match = await bcrypt.compare(password, user.password);
        if (match) {
            req.session.userId = user.id;
            res.json({ success: true });
        } else {
            res.status(401).json({ error: "Invalid credentials" });
        }
    });
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

app.get('/api/check-auth', (req, res) => {
    if (req.session.userId) res.json({ authenticated: true });
    else res.json({ authenticated: false });
});

// =======================
// ADMIN CRUD ENDPOINTS
// =======================

// Update Profile
app.put('/api/admin/profile', requireAuth, (req, res) => {
    const { name, title, about, email, phone, location, github, linkedin } = req.body;
    db.run(`UPDATE profile SET name=?, title=?, about=?, email=?, phone=?, location=?, github=?, linkedin=? WHERE id=1`,
        [name, title, about, email, phone, location, github, linkedin], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});

// Add Skill
app.post('/api/admin/skills', requireAuth, (req, res) => {
    const { category, name, proficiency } = req.body;
    db.run(`INSERT INTO skills (category, name, proficiency) VALUES (?, ?, ?)`,
        [category, name, proficiency], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID });
        });
});

app.delete('/api/admin/skills/:id', requireAuth, (req, res) => {
    db.run(`DELETE FROM skills WHERE id = ?`, req.params.id, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Add Project
app.post('/api/admin/projects', requireAuth, (req, res) => {
    const { title, description, tech_stack, link, image_url } = req.body;
    db.run(`INSERT INTO projects (title, description, tech_stack, link, image_url) VALUES (?, ?, ?, ?, ?)`,
        [title, description, tech_stack, link, image_url], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID });
        });
});

app.delete('/api/admin/projects/:id', requireAuth, (req, res) => {
    db.run(`DELETE FROM projects WHERE id = ?`, req.params.id, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Get Messages
app.get('/api/admin/messages', requireAuth, (req, res) => {
    db.all("SELECT * FROM messages ORDER BY created_at DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.delete('/api/admin/messages/:id', requireAuth, (req, res) => {
    db.run(`DELETE FROM messages WHERE id = ?`, req.params.id, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// =======================
// HTML ROUTES
// =======================

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/style.css', (req, res) => {
    res.sendFile(path.join(__dirname, 'style.css'));
});

app.get('/script.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'script.js'));
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
