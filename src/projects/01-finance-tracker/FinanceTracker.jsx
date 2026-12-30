import { useState, useEffect, useMemo } from 'react';

const STORAGE_KEY = 'cg_finance_tracker_v1';

const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Entertainment',
  'Shopping',
  'Other',
];

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investments', 'Other'];

const INITIAL_TRANSACTIONS = [
  {
    id: '1',
    type: 'income',
    title: 'Monthly Salary',
    amount: 4200,
    category: 'Salary',
    date: '2026-12-01',
  },
  {
    id: '2',
    type: 'expense',
    title: 'Apartment Rent',
    amount: 1450,
    category: 'Housing',
    date: '2026-12-02',
  },
  {
    id: '3',
    type: 'expense',
    title: 'Grocery Market',
    amount: 185.5,
    category: 'Food',
    date: '2026-12-05',
  },
  {
    id: '4',
    type: 'income',
    title: 'UI Design Freelance',
    amount: 650,
    category: 'Freelance',
    date: '2026-12-08',
  },
  {
    id: '5',
    type: 'expense',
    title: 'Metro & Transit Pass',
    amount: 75,
    category: 'Transport',
    date: '2026-12-10',
  },
  {
    id: '6',
    type: 'expense',
    title: 'Internet & Electric',
    amount: 140,
    category: 'Utilities',
    date: '2026-12-12',
  },
  {
    id: '7',
    type: 'expense',
    title: 'Streaming & Cinema',
    amount: 48,
    category: 'Entertainment',
    date: '2026-12-15',
  },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);

export default function FinanceTracker() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.transactions ?? INITIAL_TRANSACTIONS;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_TRANSACTIONS;
  });

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.monthlyBudget ?? 2500;
      }
    } catch {
      // ignore storage errors
    }
    return 2500;
  });

  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));

  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ transactions, monthlyBudget })
      );
    } catch {
      // ignore storage errors
    }
  }, [transactions, monthlyBudget]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setCategory(nextType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!title.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) return;

    const newTx = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      type,
      title: title.trim(),
      amount: numericAmount,
      category,
      date,
    };

    setTransactions((prev) => [newTx, ...prev]);
    setTitle('');
    setAmount('');
  };

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  const handleSaveBudget = (e) => {
    e.preventDefault();
    const val = parseFloat(budgetInput);
    if (!Number.isNaN(val) && val > 0) {
      setMonthlyBudget(val);
    }
    setEditingBudget(false);
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Title', 'Amount'];
    const rows = transactions.map((tx) => [
      tx.date,
      tx.type,
      tx.category,
      `"${tx.title.replace(/"/g, '""')}"`,
      tx.amount.toFixed(2),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cg-finance-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const { totalIncome, totalExpenses, balance, budgetPercent, categoryBreakdown } =
    useMemo(() => {
      let income = 0;
      let expenses = 0;
      const byCategory = {};

      for (const tx of transactions) {
        if (tx.type === 'income') {
          income += tx.amount;
        } else {
          expenses += tx.amount;
          byCategory[tx.category] = (byCategory[tx.category] || 0) + tx.amount;
        }
      }

      const breakdown = Object.entries(byCategory)
        .map(([cat, total]) => ({
          category: cat,
          total,
          percent: expenses > 0 ? Math.round((total / expenses) * 100) : 0,
        }))
        .sort((a, b) => b.total - a.total);

      return {
        totalIncome: income,
        totalExpenses: expenses,
        balance: income - expenses,
        budgetPercent:
          monthlyBudget > 0 ? Math.min(Math.round((expenses / monthlyBudget) * 100), 100) : 0,
        categoryBreakdown: breakdown,
      };
    }, [transactions, monthlyBudget]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesType = filterType === 'all' || tx.type === filterType;
      const matchesSearch =
        !q ||
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [transactions, filterType, search]);

  const overBudget = totalExpenses > monthlyBudget;

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #01 &bull; Productivity
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Personal Finance &amp; Expense Tracker
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExportCSV}
              className="rounded-xl border border-gray-700 bg-[#111827] px-4 py-2 text-sm font-semibold text-gray-200 transition-colors hover:border-[#facc15] hover:text-[#facc15]"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setTransactions(INITIAL_TRANSACTIONS);
                setMonthlyBudget(2500);
              }}
              className="rounded-xl border border-gray-800 bg-[#111827]/60 px-4 py-2 text-sm font-medium text-gray-400 transition-colors hover:text-white"
            >
              Reset Demo
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Net Balance
            </p>
            <p
              className={`mt-2 text-2xl font-extrabold ${
                balance >= 0 ? 'text-white' : 'text-rose-400'
              }`}
            >
              {formatCurrency(balance)}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Total Income
            </p>
            <p className="mt-2 text-2xl font-extrabold text-emerald-400">
              +{formatCurrency(totalIncome)}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Total Expenses
            </p>
            <p className="mt-2 text-2xl font-extrabold text-rose-400">
              -{formatCurrency(totalExpenses)}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                Monthly Budget
              </p>
              {!editingBudget && (
                <button
                  type="button"
                  onClick={() => {
                    setBudgetInput(String(monthlyBudget));
                    setEditingBudget(true);
                  }}
                  className="text-xs font-semibold text-[#facc15] hover:underline"
                >
                  Edit
                </button>
              )}
            </div>

            {editingBudget ? (
              <form onSubmit={handleSaveBudget} className="mt-2 flex gap-2">
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  className="w-full rounded-lg border border-gray-700 bg-[#0a0a0f] px-2.5 py-1 text-sm text-white focus:border-[#facc15] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#facc15] px-3 py-1 text-xs font-bold text-[#0a0a0f]"
                >
                  Save
                </button>
              </form>
            ) : (
              <>
                <div className="mt-2 flex items-baseline justify-between">
                  <p className="text-lg font-bold text-white">
                    {formatCurrency(monthlyBudget)}
                  </p>
                  <span
                    className={`text-xs font-semibold ${
                      overBudget ? 'text-rose-400' : 'text-[#facc15]'
                    }`}
                  >
                    {budgetPercent}% used
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      overBudget ? 'bg-rose-500' : 'bg-[#facc15]'
                    }`}
                    style={{ width: `${budgetPercent}%` }}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Main Grid: Add Form + Category Breakdown */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Add Transaction Form */}
          <form
            onSubmit={handleAddTransaction}
            className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6 lg:col-span-5"
          >
            <h2 className="mb-4 text-lg font-bold text-white">Add Transaction</h2>

            <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-[#0a0a0f] p-1">
              {['expense', 'income'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTypeChange(t)}
                  className={`rounded-lg py-2 text-sm font-semibold capitalize transition-colors ${
                    type === t
                      ? 'bg-[#facc15] text-[#0a0a0f]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-400">
                  Description
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Coffee, Salary, Groceries"
                  className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-400">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-400">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2.5 text-sm text-white focus:border-[#facc15] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-400">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2.5 text-sm text-white focus:border-[#facc15] focus:outline-none"
                >
                  {(type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    )
                  )}
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#facc15] py-2.5 text-sm font-bold text-[#0a0a0f] transition-colors hover:bg-[#fde047]"
              >
                Add {type === 'expense' ? 'Expense' : 'Income'}
              </button>
            </div>
          </form>

          {/* Spending Breakdown */}
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6 lg:col-span-7">
            <h2 className="mb-4 text-lg font-bold text-white">
              Expense Breakdown
            </h2>

            {categoryBreakdown.length === 0 ? (
              <p className="py-12 text-center text-sm text-gray-500">
                No expenses recorded yet.
              </p>
            ) : (
              <div className="space-y-4">
                {categoryBreakdown.map((item) => (
                  <div key={item.category}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-200">
                        {item.category}
                      </span>
                      <span className="font-mono text-gray-400">
                        {formatCurrency(item.total)} ({item.percent}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0a0a0f]">
                      <div
                        className="h-full rounded-full bg-[#facc15] transition-all duration-300"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Transaction History */}
        <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-bold text-white">Transactions</h2>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex rounded-xl bg-[#0a0a0f] p-1">
                {['all', 'income', 'expense'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilterType(f)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                      filterType === f
                        ? 'bg-[#facc15] text-[#0a0a0f]'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter transactions..."
                className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-1.5 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
              />
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-500">
              No matching transactions.
            </p>
          ) : (
            <div className="divide-y divide-gray-800/80">
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {tx.title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {tx.category} &bull; {tx.date}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span
                      className={`font-mono text-sm font-bold ${
                        tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(tx.id)}
                      aria-label={`Delete ${tx.title}`}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-gray-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
