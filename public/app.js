
const incomeForm = document.getElementById('income-form');
const expenseForm = document.getElementById('expense-form');
const transactionList = document.getElementById('transaction-list');
const messageBox = document.getElementById('message');

// Convert integer cents to formatted USD
function formatMoney(cents) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(cents / 100);
}

// Display success and error messages
function showMessage(message, type = 'success') {
    messageBox.textContent = message;
    messageBox.className = type;
}

// Send requests to the backend API
async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Request failed.');
    }

    return data;
}

// Set default dates
function setDates() {
    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);

    document.getElementById('session-date').value = localDate;
    document.getElementById('expense-date').value = localDate;
}

// Load dashboard and transaction history
async function loadDashboard() {
    try {
        const [summary, income, expenses] = await Promise.all([
            apiRequest('/api/summary'),
            apiRequest('/api/income'),
            apiRequest('/api/expenses')
        ]);

        document.getElementById('revenue').textContent =
            formatMoney(summary.revenue_cents);

        document.getElementById('expenses').textContent =
            formatMoney(summary.expenses_cents);

        document.getElementById('net-earnings').textContent =
            formatMoney(summary.net_earnings_cents);

        const transactions = [
            ...income.map(record => ({
                id: record.income_id,
                type: 'income',
                date: record.session_date,
                description: `${record.session_type} - ${record.athlete_count} athlete(s)`,
                amount: record.amount_cents
            })),

            ...expenses.map(record => ({
                id: record.expense_id,
                type: 'expenses',
                date: record.expense_date,
                description: `${record.category}: ${record.description}`,
                amount: record.amount_cents
            }))
        ];

        transactions.sort((a, b) =>
            b.date.localeCompare(a.date) || b.id - a.id
        );

        renderTransactions(transactions);

    } catch (error) {
        showMessage(error.message, 'error');
        transactionList.innerHTML =
            '<tr><td colspan="5">Unable to load transactions.</td></tr>';
    }
}

// Display saved transactions safely
function renderTransactions(transactions) {
    transactionList.replaceChildren();

    if (transactions.length === 0) {
        transactionList.innerHTML =
            '<tr><td colspan="5">No transactions recorded yet.</td></tr>';
        return;
    }

    transactions.forEach(transaction => {
        const row = document.createElement('tr');

        const values = [
            transaction.date,
            transaction.type === 'income' ? 'Income' : 'Expense',
            transaction.description,
            (transaction.type === 'income' ? '+' : '-') +
                formatMoney(transaction.amount)
        ];

        values.forEach((value, index) => {
            const cell = document.createElement('td');
            cell.textContent = value;

            if (index === 3) {
                cell.className =
                    transaction.type === 'income'
                        ? 'positive' : 'negative';
            }

            row.appendChild(cell);
        });

        const actionCell = document.createElement('td');
        const deleteButton = document.createElement('button');

        deleteButton.textContent = 'Delete';
        deleteButton.className = 'delete-button';

        deleteButton.addEventListener('click', () => {
            deleteTransaction(
                transaction.type,
                transaction.id,
                deleteButton
            );
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        transactionList.appendChild(row);
    });
}

// Save income or expense records
async function submitForm(event, endpoint) {
    event.preventDefault();

    const form = event.target;
    const button = form.querySelector('button');
    const data = Object.fromEntries(new FormData(form));

    button.disabled = true;
    showMessage('Saving transaction...', '');

    try {
        const result = await apiRequest(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        form.reset();
        setDates();

        showMessage(result.message);
        await loadDashboard();

    } catch (error) {
        showMessage(error.message, 'error');

    } finally {
        button.disabled = false;
    }
}

// Income form submission
incomeForm.addEventListener('submit', event => {
    submitForm(event, '/api/income');
});

// Expense form submission
expenseForm.addEventListener('submit', event => {
    submitForm(event, '/api/expenses');
});

// Delete an existing transaction
async function deleteTransaction(type, id, button) {
    if (!confirm('Are you sure you want to delete this transaction?')) {
        return;
    }

    button.disabled = true;

    try {
        const result = await apiRequest(
            `/api/transactions/${type}/${id}`,
            { method: 'DELETE' }
        );

        showMessage(result.message);
        await loadDashboard();

    } catch (error) {
        showMessage(error.message, 'error');

    } finally {
        button.disabled = false;
    }
}

// Initialize the application
setDates();
loadDashboard();
