const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'portfolio.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    const stmt = db.prepare("INSERT INTO skills (category, name, proficiency) VALUES (?, ?, ?)");
    stmt.run('Language', 'C#', 90);
    stmt.finalize();
});

db.close(() => {
    console.log("C# added successfully.");
});
