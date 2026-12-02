
# Trenches 101 – Training Income & Expense Tracker

## Developer
Julian McCleod
University of Central Florida
COP 5818 – Web Application Development
Fall 2026
Individual Project

## Project Overview

Trenches 101 is a financial tracking web application designed
for independent sports trainers and coaches. The application
allows users to record training income, manage business
expenses, calculate net earnings, and review transaction history.

I chose this project because of my background as a former
professional football player, football coach, and private
sports trainer. I wanted to develop something that connects
my experience in athletics with the financial and technical
skills I am learning in my FinTech graduate program at UCF.

## Essential Features

1. Income Tracking
   - Record individual and group training payments.
   - Track session dates, session types, and athlete counts.

2. Expense Tracking
   - Record equipment, transportation, marketing, field
     rental, and other business expenses.

3. Financial Dashboard
   - Automatically calculate total revenue, total expenses,
     and net earnings.

4. Transaction History
   - View previously recorded transactions.
   - Delete transactions and automatically update totals.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- SQLite
- Git and GitHub

## Project Structure

    trenches101-finance-tracker/
    |-- public/
    |   |-- index.html
    |   |-- style.css
    |   |-- app.js
    |-- data/
    |-- database.js
    |-- server.js
    |-- package.json
    |-- package-lock.json
    |-- .gitignore
    |-- README.md

## Installation and Setup

Node.js version 24 is recommended because this project uses
the built-in node:sqlite module.

1. Clone the GitHub repository.
2. Open the project directory in a terminal.
3. Install dependencies:

       npm install

4. Start the application:

       npm start

5. Open the following address in a web browser:

       http://localhost:3000

The SQLite database is created automatically when the
application starts.

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /api/income | Retrieve income records |
| POST | /api/income | Add income |
| GET | /api/expenses | Retrieve expense records |
| POST | /api/expenses | Add expenses |
| GET | /api/summary | Retrieve financial totals |
| DELETE | /api/transactions/:type/:id | Delete a transaction |

## Financial Calculations

Financial amounts are stored as integer cents to avoid
floating-point rounding errors during calculations.

Net Earnings = Total Revenue - Total Expenses

## Demonstration Data

All financial records used during testing are fictional
and intended for academic demonstration purposes.

| Transaction | Amount |
|-------------|-------:|
| Individual DL Training | $60.00 |
| Group Training | $75.00 |
| Individual OL Training | $60.00 |
| Training Equipment | -$35.00 |
| Field Rental | -$20.00 |

Total Revenue: $195.00
Total Expenses: $55.00
Net Earnings: $140.00

## Testing Results

| Test | Description | Result |
|------|-------------|--------|
| T1 | Successful income entry | PASS |
| T2 | Financial calculations | PASS |
| T3 | Missing required field | PASS |
| T4 | Negative payment rejection | PASS |
| T5 | Minimum payment boundary | PASS |
| T6 | Transaction deletion | PASS |
| T7 | Nonexistent transaction | PASS |
| T8 | Database persistence after restart | PASS |

All eight planned functional tests passed.

## Current Limitations

- Designed for local, single-user operation.
- No user authentication.
- No bank account integration.
- No automated tax reporting.
- Not intended for production financial use.

## Future Improvements

- User authentication and individual accounts.
- Monthly and annual financial reports.
- CSV export functionality.
- Financial performance charts.
- Online payment integration.
- Cloud database deployment.

## Conclusion

This project allowed me to apply web development and
financial technology concepts to a business idea that is
personally relevant to my career. Trenches 101 demonstrates
how technology can help independent sports trainers manage
their finances and better understand their business
performance.
