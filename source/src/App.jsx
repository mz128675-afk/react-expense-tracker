import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'expense-tracker-expenses'

const CATEGORIES = [
  { name: 'Food', emoji: '🍔', color: '#f97316' },
  { name: 'Transport', emoji: '🚌', color: '#0ea5e9' },
  { name: 'Shopping', emoji: '🛍️', color: '#8b5cf6' },
  { name: 'Bills', emoji: '🧾', color: '#ef4444' },
  { name: 'Entertainment', emoji: '🎬', color: '#ec4899' },
  { name: 'Other', emoji: '📦', color: '#64748b' },
]

const SAMPLE_EXPENSES = [
  { id: 'sample-1', title: 'Grocery shopping', amount: 3500, category: 'Food', date: '2026-11-25' },
  { id: 'sample-2', title: 'Bus fare to university', amount: 200, category: 'Transport', date: '2026-11-26' },
  { id: 'sample-3', title: 'Electricity bill', amount: 4200, category: 'Bills', date: '2026-11-24' },
  { id: 'sample-4', title: 'New headphones', amount: 2800, category: 'Shopping', date: '2026-11-23' },
  { id: 'sample-5', title: 'Movie night', amount: 1200, category: 'Entertainment', date: '2026-11-22' },
]

function categoryInfo(name) {
  return CATEGORIES.find((c) => c.name === name) || CATEGORIES[5]
}

function loadExpenses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // Corrupt storage — fall through to samples
  }
  return SAMPLE_EXPENSES
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function formatAmount(n) {
  return 'Rs ' + Number(n).toLocaleString('en-PK')
}

function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function App() {
  const [expenses, setExpenses] = useState(loadExpenses)
  const [filter, setFilter] = useState('All')
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [date, setDate] = useState(todayISO())
  const [error, setError] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
  }, [expenses])

  const visible = useMemo(
    () =>
      (filter === 'All' ? expenses : expenses.filter((e) => e.category === filter))
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : -1)),
    [expenses, filter],
  )

  const totalSpent = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses])

  const filteredTotal = useMemo(
    () => visible.reduce((sum, e) => sum + e.amount, 0),
    [visible],
  )

  const byCategory = useMemo(() => {
    const totals = {}
    for (const e of expenses) totals[e.category] = (totals[e.category] || 0) + e.amount
    return CATEGORIES.map((c) => ({ ...c, total: totals[c.name] || 0 })).filter((c) => c.total > 0)
  }, [expenses])

  function addExpense(e) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Please enter what you spent on.')
      return
    }
    const value = Number(amount)
    if (!amount || Number.isNaN(value) || value <= 0) {
      setError('Please enter a valid amount greater than 0.')
      return
    }
    if (!date) {
      setError('Please pick a date.')
      return
    }
    const expense = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: title.trim(),
      amount: value,
      category,
      date,
    }
    setExpenses((prev) => [expense, ...prev])
    setTitle('')
    setAmount('')
    setCategory('Food')
    setDate(todayISO())
    setError('')
  }

  function deleteExpense(id) {
    setExpenses((prev) => prev.filter((e) => e.id !== id))
  }

  return (
    <div className="page">
      <header className="hero">
        <h1>💰 Expense Tracker</h1>
        <p>Track every rupee — add, filter and see where your money goes.</p>
        <div className="stat-cards">
          <div className="stat">
            <span className="stat-label">Total spent</span>
            <span className="stat-value">{formatAmount(totalSpent)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Expenses</span>
            <span className="stat-value">{expenses.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Showing ({filter})</span>
            <span className="stat-value">{formatAmount(filteredTotal)}</span>
          </div>
        </div>
      </header>

      <main className="layout">
        <section className="card form-card">
          <h2>Add an expense</h2>
          <form onSubmit={addExpense}>
            <label>
              What did you spend on?
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Lunch at the canteen"
                maxLength={80}
              />
            </label>
            <div className="form-row">
              <label>
                Amount (Rs)
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 500"
                />
              </label>
              <label>
                Category
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Date
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
            </div>
            {error && <p className="error">{error}</p>}
            <button type="submit" className="btn-primary">
              + Add expense
            </button>
          </form>
        </section>

        <section className="card list-card">
          <h2>Your expenses</h2>
          <div className="filters">
            {['All', ...CATEGORIES.map((c) => c.name)].map((name) => (
              <button
                key={name}
                type="button"
                className={filter === name ? 'chip active' : 'chip'}
                onClick={() => setFilter(name)}
              >
                {name === 'All' ? 'All' : `${categoryInfo(name).emoji} ${name}`}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <p className="empty">
              {filter === 'All'
                ? 'No expenses yet — add your first one above.'
                : `No ${filter} expenses yet.`}
            </p>
          ) : (
            <ul className="expense-list">
              {visible.map((e) => {
                const info = categoryInfo(e.category)
                return (
                  <li key={e.id} className="expense-item">
                    <span className="expense-icon" style={{ backgroundColor: info.color }}>
                      {info.emoji}
                    </span>
                    <div className="expense-main">
                      <span className="expense-title">{e.title}</span>
                      <span className="expense-meta">
                        {info.name} · {formatDate(e.date)}
                      </span>
                    </div>
                    <span className="expense-amount">{formatAmount(e.amount)}</span>
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => deleteExpense(e.id)}
                      aria-label={`Delete ${e.title}`}
                    >
                      ✕
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {byCategory.length > 0 && (
          <section className="card breakdown-card">
            <h2>Spending by category</h2>
            <ul className="breakdown-list">
              {byCategory.map((c) => (
                <li key={c.name} className="breakdown-row">
                  <span className="breakdown-label">
                    {c.emoji} {c.name}
                  </span>
                  <span className="breakdown-bar-wrap">
                    <span
                      className="breakdown-bar"
                      style={{
                        width: `${Math.max(4, (c.total / totalSpent) * 100)}%`,
                        backgroundColor: c.color,
                      }}
                    />
                  </span>
                  <span className="breakdown-value">{formatAmount(c.total)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="footer">
        Built with React 19 + Vite · Data is saved in your browser (localStorage)
      </footer>
    </div>
  )
}
