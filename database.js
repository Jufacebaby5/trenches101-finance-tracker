
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const dataDir = path.join(__dirname, 'data');

fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(
    path.join(dataDir, 'trenches101.db')
);

db.exec(`
    CREATE TABLE IF NOT EXISTS income (
        income_id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_date TEXT NOT NULL,
        session_type TEXT NOT NULL,
        athlete_count INTEGER NOT NULL CHECK(athlete_count > 0),
        amount_cents INTEGER NOT NULL CHECK(amount_cents > 0)
    );

    CREATE TABLE IF NOT EXISTS expenses (
        expense_id INTEGER PRIMARY KEY AUTOINCREMENT,
        expense_date TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        amount_cents INTEGER NOT NULL CHECK(amount_cents > 0)
    );
`);

module.exports = db;
