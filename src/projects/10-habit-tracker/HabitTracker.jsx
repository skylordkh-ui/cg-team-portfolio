import { useState, useEffect, useMemo } from 'react';

const STORAGE_KEY = 'cg_habit_tracker_v1';

function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label =
      i === 0
        ? 'Today'
        : d.toLocaleDateString('en-US', { weekday: 'short' });
    days.push({ iso, label });
  }
  return days;
}

function getStreak(completedDates, todayIso) {
  let streak = 0;
  const set = new Set(completedDates);
  const d = new Date(todayIso + 'T00:00:00');

  // If not done today yet, start checking from yesterday
  if (!set.has(todayIso)) {
    d.setDate(d.getDate() - 1);
  }

  while (set.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

const INITIAL_HABITS = [
  { id: 'h1', name: 'Drink 8 glasses of water', dates: [] },
  { id: 'h2', name: 'Read for 15 minutes', dates: [] },
  { id: 'h3', name: 'Walk or exercise', dates: [] },
];

export default function HabitTracker() {
  const [habits, setHabits] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_HABITS;
  });

  const [newHabit, setNewHabit] = useState('');
  const days = useMemo(() => getLast7Days(), []);
  const todayIso = days[days.length - 1].iso;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    } catch {
      // ignore
    }
  }, [habits]);

  const toggleDay = (habitId, dateIso) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.dates.includes(dateIso);
        return {
          ...h,
          dates: exists
            ? h.dates.filter((d) => d !== dateIso)
            : [...h.dates, dateIso],
        };
      })
    );
  };

  const handleAddHabit = (e) => {
    e.preventDefault();
    if (!newHabit.trim()) return;
    setHabits((prev) => [
      ...prev,
      { id: `h-${Date.now()}`, name: newHabit.trim(), dates: [] },
    ]);
    setNewHabit('');
  };

  const deleteHabit = (id) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const doneToday = habits.filter((h) => h.dates.includes(todayIso)).length;
  const todayPercent =
    habits.length > 0 ? Math.round((doneToday / habits.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #10 &bull; Games &amp; Tools
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Daily Habit Tracker
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Tap a box each day you finish a habit to build your streak.
            </p>
          </div>

          <div className="self-start rounded-xl border border-gray-800 bg-[#111827]/80 px-4 py-2.5 text-right">
            <p className="text-xs text-gray-400">Today&apos;s Progress</p>
            <p className="text-sm font-bold text-[#facc15]">
              {doneToday} / {habits.length} done ({todayPercent}%)
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#111827]">
          <div
            className="h-full rounded-full bg-[#facc15] transition-all duration-300"
            style={{ width: `${todayPercent}%` }}
          />
        </div>

        {/* Add Habit */}
        <form onSubmit={handleAddHabit} className="flex gap-3">
          <input
            type="text"
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            placeholder="Add a new daily habit (e.g. Meditate 10 min)..."
            className="flex-1 rounded-xl border border-gray-800 bg-[#111827] px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#facc15] px-6 py-3 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
          >
            + Add Habit
          </button>
        </form>

        {/* 7-Day Habit Grid */}
        <div className="overflow-x-auto rounded-2xl border border-gray-800 bg-[#111827]/80 p-5">
          {habits.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-500">
              No habits yet. Add one above to get started!
            </p>
          ) : (
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-b border-gray-800 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  <th className="pb-3 pr-4">Habit</th>
                  {days.map((d) => (
                    <th key={d.iso} className="pb-3 text-center">
                      <span
                        className={
                          d.iso === todayIso ? 'text-[#facc15]' : 'text-gray-400'
                        }
                      >
                        {d.label}
                      </span>
                    </th>
                  ))}
                  <th className="pb-3 pl-4 text-center">Streak</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/70">
                {habits.map((habit) => {
                  const streak = getStreak(habit.dates, todayIso);
                  return (
                    <tr key={habit.id}>
                      <td className="py-4 pr-4 text-sm font-semibold text-white">
                        {habit.name}
                      </td>
                      {days.map((d) => {
                        const checked = habit.dates.includes(d.iso);
                        return (
                          <td key={d.iso} className="py-4 text-center">
                            <button
                              type="button"
                              onClick={() => toggleDay(habit.id, d.iso)}
                              aria-label={`Mark ${habit.name} on ${d.label}`}
                              className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                                checked
                                  ? 'border-[#facc15] bg-[#facc15] text-[#0a0a0f]'
                                  : 'border-gray-700 bg-[#0a0a0f] text-gray-600 hover:border-[#facc15]/60'
                              }`}
                            >
                              {checked ? '✓' : ''}
                            </button>
                          </td>
                        );
                      })}
                      <td className="py-4 pl-4 text-center">
                        <span className="inline-flex items-center rounded-full bg-[#facc15]/10 px-2.5 py-0.5 text-xs font-bold text-[#facc15]">
                          {streak}d
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <button
                          type="button"
                          onClick={() => deleteHabit(habit.id)}
                          className="text-xs text-gray-500 hover:text-rose-400"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
