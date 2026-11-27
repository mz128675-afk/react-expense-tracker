# React Expense Tracker

**Live demo:** https://mz128675-afk.github.io/react-expense-tracker/

A simple expense tracker built with **React 19 + Vite**. Add your daily expenses, filter them by category, and see where your money goes — all data is saved in the browser (localStorage), so nothing is lost on refresh.

## Features

- **Add an expense** — title, amount (Rs), category and date, with form validation
- **Delete an expense** — one click removes it from the list
- **Filter by category** — All, Food, Transport, Shopping, Bills, Entertainment, Other
- **Total spent** — overall total, number of expenses, and the total for the selected filter
- **Spending by category** — a breakdown bar for each category you spent on
- **Saved in localStorage** — expenses survive page refresh; 5 sample expenses are shown on first run
- **Responsive UI** — clean layout that works on phone and desktop

## Tech used

- React 19
- Vite 8
- Plain CSS (no UI library)
- localStorage for data storage

## How to run

```bash
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

To build for production:

```bash
npm run build
npm run preview
```

## Run from source

The full Vite source code is in the `source/` folder:

```bash
cd source
npm install
npm run dev
```

## Project

This is project **#10** in Mirza Zubair's GitHub portfolio (mz128675-afk). Built with only the languages he knows: HTML, CSS, JavaScript, React.
