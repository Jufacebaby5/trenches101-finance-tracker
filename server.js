
const express = require('express');
const path = require('node:path');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Validate calendar dates
function validDate(value) {
    if (typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(value + 'T00:00:00Z');

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

// Convert dollars to integer cents
function toCents(value) {
    if (typeof value !== 'string' &&
        typeof value !== 'number') {
        return null;
    }

    const text = String(value).trim();

    if (!/^\d+(\.\d{1,2})?$/.test(text)) {
        return null;
    }

    const [dollars, fraction = ''] = text.split('.');
    const cents = Number(dollars) * 100 +
        Number(fraction.padEnd(2, '0'));

    return Number.isSafeInteger(cents) &&
        cents > 0 && cents <= 100000000
        ? cents : null;
}

function validText(value) {
    return typeof value === 'string' &&
        value.trim().length > 0 &&
        value.trim().length <= 200;
}

// Retrieve income
app.get('/api/income', (req, res) => {
    const records = db.prepare(`
        SELECT * FROM income
        ORDER BY session_date DESC, income_id DESC
    `).all();

    res.json(records);
});

// Add income
app.post('/api/income', (req, res) => {
    const {
        session_date,
        session_type,
        athlete_count,
        amount
    } = req.body || {};

    const cents = toCents(amount);
    const athletes = Number(athlete_count);

    if (!validDate(session_date) ||
        !validText(session_type) ||
        !Number.isInteger(athletes) ||
        athletes < 1 ||
        athletes > 100 ||
        cents === null) {

        return res.status(400).json({
            error: 'Enter a valid date, session type, 1-100 athletes, and a positive amount with up to two decimal places.'
        });
    }

    const result = db.prepare(`
        INSERT INTO income
        (session_date, session_type, athlete_count, amount_cents)
        VALUES (?, ?, ?, ?)
    `).run(
        session_date,
        session_type.trim(),
        athletes,
        cents
    );

    res.status(201).json({
        message: 'Income recorded successfully.',
        id: Number(result.lastInsertRowid)
    });
});

// Retrieve expenses
app.get('/api/expenses', (req, res) => {
    const records = db.prepare(`
        SELECT * FROM expenses
        ORDER BY expense_date DESC, expense_id DESC
    `).all();

    res.json(records);
});

// Add expense
app.post('/api/expenses', (req, res) => {
    const {
        expense_date,
        category,
        description,
        amount
    } = req.body || {};

    const cents = toCents(amount);

    if (!validDate(expense_date) ||
        !validText(category) ||
        !validText(description) ||
        cents === null) {

        return res.status(400).json({
            error: 'Enter a valid date, category, description, and positive expense amount.'
        });
    }

    const result = db.prepare(`
        INSERT INTO expenses
        (expense_date, category, description, amount_cents)
        VALUES (?, ?, ?, ?)
    `).run(
        expense_date,
        category.trim(),
        description.trim(),
        cents
    );

    res.status(201).json({
        message: 'Expense recorded successfully.',
        id: Number(result.lastInsertRowid)
    });
});

// Calculate financial summary
app.get('/api/summary', (req, res) => {
    const revenue = db.prepare(`
        SELECT COALESCE(SUM(amount_cents), 0) AS total
        FROM income
    `).get().total;

    const expenses = db.prepare(`
        SELECT COALESCE(SUM(amount_cents), 0) AS total
        FROM expenses
    `).get().total;

    res.json({
        revenue_cents: revenue,
        expenses_cents: expenses,
        net_earnings_cents: revenue - expenses
    });
});

// Delete transaction
app.delete('/api/transactions/:type/:id', (req, res) => {
    const { type, id } = req.params;
    const recordId = Number(id);

    if (!Number.isSafeInteger(recordId) || recordId < 1) {
        return res.status(400).json({
            error: 'Invalid transaction ID.'
        });
    }

    let result;

    if (type === 'income') {
        result = db.prepare(`
            DELETE FROM income WHERE income_id = ?
        `).run(recordId);

    } else if (type === 'expenses') {
        result = db.prepare(`
            DELETE FROM expenses WHERE expense_id = ?
        `).run(recordId);

    } else {
        return res.status(400).json({
            error: 'Invalid transaction type.'
        });
    }

    if (result.changes === 0) {
        return res.status(404).json({
            error: 'Transaction not found.'
        });
    }

    res.json({
        message: 'Transaction deleted successfully.'
    });
});

// Handle unknown API endpoints
app.use('/api', (req, res) => {
    res.status(404).json({
        error: 'API endpoint not found.'
    });
});

// Handle server errors
app.use((err, req, res, next) => {
    console.error(err);

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON request.'
        });
    }

    res.status(500).json({
        error: 'An unexpected server error occurred.'
    });
});

app.listen(PORT, '127.0.0.1', () => {
    console.log('Trenches 101 server is running!');
    console.log(`http://localhost:${PORT}`);
});
