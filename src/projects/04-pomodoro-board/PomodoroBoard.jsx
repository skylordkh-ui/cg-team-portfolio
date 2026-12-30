import { useState, useEffect, useRef } from 'react';

const STORAGE_KEY = 'cg_pomodoro_board_v1';
const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

const INITIAL_TASKS = [
  { id: 't1', title: 'Review project goals', status: 'todo' },
  { id: 't2', title: 'Build main feature', status: 'doing' },
  { id: 't3', title: 'Test and save changes', status: 'done' },
];

const COLUMNS = [
  { id: 'todo', label: 'To Do' },
  { id: 'doing', label: 'Doing' },
  { id: 'done', label: 'Done' },
];

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // ignore audio errors
  }
}

export default function PomodoroBoard() {
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState('focus'); // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).sessions ?? 0;
    } catch {
      // ignore
    }
    return 0;
  });

  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).tasks ?? INITIAL_TASKS;
    } catch {
      // ignore
    }
    return INITIAL_TASKS;
  });

  const [newTask, setNewTask] = useState('');
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, sessions }));
    } catch {
      // ignore
    }
  }, [tasks, sessions]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playChime();
          if (modeRef.current === 'focus') {
            setSessions((s) => s + 1);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const switchMode = (nextMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft((nextMode === 'focus' ? focusMinutes : breakMinutes) * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft((mode === 'focus' ? focusMinutes : breakMinutes) * 60);
  };

  const adjustMinutes = (delta) => {
    if (isRunning) return;
    if (mode === 'focus') {
      const next = Math.min(90, Math.max(1, focusMinutes + delta));
      setFocusMinutes(next);
      setSecondsLeft(next * 60);
    } else {
      const next = Math.min(60, Math.max(1, breakMinutes + delta));
      setBreakMinutes(next);
      setSecondsLeft(next * 60);
    }
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks((prev) => [
      ...prev,
      { id: `t-${Date.now()}`, title: newTask.trim(), status: 'todo' },
    ]);
    setNewTask('');
  };

  const moveTask = (id, nextStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #04 &bull; Productivity
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Pomodoro &amp; Task Board
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Start a focus timer, add your tasks, and move them to Done.
            </p>
          </div>

          <div className="self-start rounded-xl border border-gray-800 bg-[#111827]/80 px-4 py-2 text-xs font-semibold text-gray-300">
            Focus Sessions Done:{' '}
            <span className="text-sm font-bold text-[#facc15]">{sessions}</span>
          </div>
        </div>

        {/* Pomodoro Timer Card */}
        <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6 text-center sm:p-8">
          <div className="mb-6 inline-flex rounded-xl bg-[#0a0a0f] p-1">
            <button
              type="button"
              onClick={() => switchMode('focus')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${mode === 'focus'
                ? 'bg-[#facc15] text-[#0a0a0f]'
                : 'text-gray-400 hover:text-white'
                }`}
            >
              Focus (25m)
            </button>
            <button
              type="button"
              onClick={() => switchMode('break')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${mode === 'break'
                ? 'bg-[#facc15] text-[#0a0a0f]'
                : 'text-gray-400 hover:text-white'
                }`}
            >
              Break (5m)
            </button>
          </div>

          <div className="my-2 font-mono text-6xl font-extrabold tracking-tight text-white sm:text-7xl">
            {formatTime(secondsLeft)}
          </div>

          <div className="mb-4 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={isRunning}
              onClick={() => adjustMinutes(-5)}
              className="rounded-lg border border-gray-800 bg-[#0a0a0f] px-2.5 py-1 text-xs font-semibold text-gray-300 hover:border-[#facc15] disabled:opacity-40"
            >
              -5m
            </button>
            <button
              type="button"
              disabled={isRunning}
              onClick={() => adjustMinutes(-1)}
              className="rounded-lg border border-gray-800 bg-[#0a0a0f] px-2.5 py-1 text-xs font-semibold text-gray-300 hover:border-[#facc15] disabled:opacity-40"
            >
              -1m
            </button>
            <input
              type="number"
              min="1"
              max={mode === 'focus' ? 90 : 60}
              disabled={isRunning}
              value={mode === 'focus' ? focusMinutes : breakMinutes}
              onChange={(e) => {
                if (isRunning) return;
                const val = parseInt(e.target.value, 10);
                if (Number.isNaN(val)) return;
                const max = mode === 'focus' ? 90 : 60;
                const clamped = Math.min(max, Math.max(1, val));
                if (mode === 'focus') {
                  setFocusMinutes(clamped);
                } else {
                  setBreakMinutes(clamped);
                }
                setSecondsLeft(clamped * 60);
              }}
              aria-label="Timer minutes"
              className="w-14 rounded-lg border border-gray-700 bg-[#0a0a0f] px-2 py-1 text-center text-xs font-bold text-[#facc15] focus:border-[#facc15] focus:outline-none disabled:opacity-40"
            />
            <span className="text-xs text-gray-400">min</span>
            <button
              type="button"
              disabled={isRunning}
              onClick={() => adjustMinutes(1)}
              className="rounded-lg border border-gray-800 bg-[#0a0a0f] px-2.5 py-1 text-xs font-semibold text-gray-300 hover:border-[#facc15] disabled:opacity-40"
            >
              +1m
            </button>
            <button
              type="button"
              disabled={isRunning}
              onClick={() => adjustMinutes(5)}
              className="rounded-lg border border-gray-800 bg-[#0a0a0f] px-2.5 py-1 text-xs font-semibold text-gray-300 hover:border-[#facc15] disabled:opacity-40"
            >
              +5m
            </button>
          </div>

          <p className="mb-6 text-xs text-gray-400">
            {mode === 'focus'
              ? 'Stay on one task until the timer ends.'
              : 'Take a short rest before your next round.'}
          </p>

          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="rounded-xl bg-[#facc15] px-8 py-3 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
            >
              {isRunning ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={resetTimer}
              className="rounded-xl border border-gray-700 bg-[#0a0a0f] px-5 py-3 text-sm font-semibold text-gray-300 hover:text-white"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Add Task Bar */}
        <form onSubmit={handleAddTask} className="flex gap-3">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Write a new task..."
            className="flex-1 rounded-xl border border-gray-800 bg-[#111827] px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#facc15] px-6 py-3 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
          >
            + Add Task
          </button>
        </form>

        {/* 3-Column Task Board */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                className="rounded-2xl border border-gray-800 bg-[#111827]/70 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#facc15]">
                    {col.label}
                  </h2>
                  <span className="rounded-full bg-[#0a0a0f] px-2.5 py-0.5 text-xs font-semibold text-gray-400">
                    {colTasks.length}
                  </span>
                </div>

                {colTasks.length === 0 ? (
                  <p className="py-8 text-center text-xs text-gray-500">
                    No tasks here
                  </p>
                ) : (
                  <div className="space-y-3">
                    {colTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-xl border border-gray-800 bg-[#0a0a0f]/80 p-3.5"
                      >
                        <p className="text-sm font-medium text-white">
                          {task.title}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex gap-1.5">
                            {col.id !== 'todo' && (
                              <button
                                type="button"
                                onClick={() =>
                                  moveTask(
                                    task.id,
                                    col.id === 'done' ? 'doing' : 'todo'
                                  )
                                }
                                className="rounded-lg border border-gray-700 px-2.5 py-1 text-xs text-gray-300 hover:border-[#facc15] hover:text-white"
                              >
                                &larr; Back
                              </button>
                            )}
                            {col.id !== 'done' && (
                              <button
                                type="button"
                                onClick={() =>
                                  moveTask(
                                    task.id,
                                    col.id === 'todo' ? 'doing' : 'done'
                                  )
                                }
                                className="rounded-lg bg-[#facc15]/15 px-2.5 py-1 text-xs font-semibold text-[#facc15] hover:bg-[#facc15] hover:text-[#0a0a0f]"
                              >
                                {col.id === 'todo' ? 'Start →' : 'Done →'}
                              </button>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => deleteTask(task.id)}
                            className="text-xs text-gray-500 hover:text-rose-400"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
