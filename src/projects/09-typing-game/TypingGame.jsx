import { useState, useEffect, useRef } from 'react';

const STORAGE_KEY = 'cg_typing_game_best_v1';

const WORD_PROMPTS = [
  'Practice makes progress every single day. Keep your eyes on the screen and let your fingers find a steady rhythm.',
  'A good morning starts with a clear plan, a warm cup of coffee, and one small goal you can finish before noon.',
  'Learning to type faster is not about rushing. Focus on accuracy first, and speed will follow naturally over time.',
  'Clean code is easy to read, simple to test, and a joy to share with teammates who build alongside you.',
];

const CODE_PROMPTS = [
  'const [count, setCount] = useState(0); return <button onClick={() => setCount(c => c + 1)}>{count}</button>;',
  'const items = data.filter(item => item.active).map(item => item.name.trim()); console.log(items);',
  'async function loadUser(id) { const res = await fetch(`/api/users/${id}`); return res.json(); }',
];

export default function TypingGame() {
  const [duration, setDuration] = useState(30); // 15 | 30 | 60
  const [mode, setMode] = useState('words'); // 'words' | 'code'
  const [promptIndex, setPromptIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const [bestWpm, setBestWpm] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const inputRef = useRef(null);

  const prompts = mode === 'words' ? WORD_PROMPTS : CODE_PROMPTS;
  const targetText = prompts[promptIndex % prompts.length];

  // Countdown timer
  useEffect(() => {
    if (!isRunning || isFinished) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, isFinished]);

  // Calculate live stats
  const elapsedSeconds = Math.max(1, duration - timeLeft);
  let correctChars = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === targetText[i]) correctChars++;
  }
  const accuracy =
    typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100;
  const wpm =
    typed.length > 0
      ? Math.round((correctChars / 5) / (elapsedSeconds / 60))
      : 0;

  // Save best WPM when finished
  useEffect(() => {
    if (isFinished && wpm > bestWpm) {
      setBestWpm(wpm);
      try {
        localStorage.setItem(STORAGE_KEY, String(wpm));
      } catch {
        // ignore
      }
    }
  }, [isFinished, wpm, bestWpm]);

  const resetGame = (nextDuration = duration, nextIndex = promptIndex) => {
    setIsRunning(false);
    setIsFinished(false);
    setTyped('');
    setTimeLeft(nextDuration);
    setPromptIndex(nextIndex);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleInputChange = (e) => {
    if (isFinished) return;
    const val = e.target.value;
    if (!isRunning && val.length > 0) {
      setIsRunning(true);
    }
    setTyped(val);
    if (val.length >= targetText.length) {
      setIsRunning(false);
      setIsFinished(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #09 &bull; Games &amp; Tools
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Speed Typing Arena
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Click the box below and start typing—the timer begins on your first key.
            </p>
          </div>

          <div className="self-start rounded-xl border border-gray-800 bg-[#111827]/80 px-4 py-2 text-xs font-semibold text-gray-300">
            Best Speed: <span className="text-sm font-bold text-[#facc15]">{bestWpm} WPM</span>
          </div>
        </div>

        {/* Settings Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-400">Time:</span>
            {[15, 30, 60].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  setDuration(sec);
                  resetGame(sec, promptIndex);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  duration === sec
                    ? 'bg-[#facc15] text-[#0a0a0f]'
                    : 'border border-gray-800 bg-[#111827] text-gray-300 hover:text-white'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-400">Mode:</span>
            {[
              { id: 'words', label: 'Easy Words' },
              { id: 'code', label: 'Code' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  resetGame(duration, 0);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  mode === m.id
                    ? 'bg-[#facc15] text-[#0a0a0f]'
                    : 'border border-gray-800 bg-[#111827] text-gray-300 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Time Left
            </p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#facc15]">
              {timeLeft}s
            </p>
          </div>
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Speed
            </p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-white">
              {wpm} <span className="text-sm font-normal text-gray-400">WPM</span>
            </p>
          </div>
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Accuracy
            </p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-emerald-400">
              {accuracy}%
            </p>
          </div>
        </div>

        {/* Prompt Display */}
        <div
          onClick={() => inputRef.current?.focus()}
          className="cursor-text rounded-2xl border border-gray-800 bg-[#111827]/90 p-6 font-mono text-lg leading-relaxed tracking-wide sm:text-xl"
        >
          {targetText.split('').map((char, idx) => {
            let colorClass = 'text-gray-500';
            if (idx < typed.length) {
              colorClass =
                typed[idx] === char
                  ? 'text-emerald-400'
                  : 'bg-rose-500/20 text-rose-400';
            } else if (idx === typed.length && !isFinished) {
              colorClass = 'border-b-2 border-[#facc15] text-white';
            }
            return (
              <span key={idx} className={colorClass}>
                {char}
              </span>
            );
          })}
        </div>

        {/* Input Box */}
        <textarea
          ref={inputRef}
          rows={3}
          disabled={isFinished}
          value={typed}
          onChange={handleInputChange}
          placeholder="Start typing here..."
          spellCheck={false}
          autoComplete="off"
          className="w-full rounded-2xl border border-gray-800 bg-[#0a0a0f] p-4 font-mono text-sm text-white placeholder-gray-600 focus:border-[#facc15] focus:outline-none disabled:opacity-50"
        />

        {/* Result Banner + Controls */}
        {isFinished && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#facc15]/40 bg-[#facc15]/10 p-5 sm:flex-row">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#facc15]">
                Round Complete {wpm >= bestWpm && wpm > 0 ? '• New Best!' : ''}
              </p>
              <p className="mt-1 text-lg font-bold text-white">
                {wpm} WPM with {accuracy}% accuracy
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => resetGame(duration, promptIndex)}
                className="rounded-xl border border-gray-700 bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:border-[#facc15]"
              >
                Retry Same
              </button>
              <button
                type="button"
                onClick={() => resetGame(duration, promptIndex + 1)}
                className="rounded-xl bg-[#facc15] px-5 py-2 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047]"
              >
                Next Text &rarr;
              </button>
            </div>
          </div>
        )}

        {!isFinished && (
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => resetGame(duration, promptIndex + 1)}
              className="rounded-xl border border-gray-800 bg-[#111827] px-4 py-2 text-xs font-semibold text-gray-300 hover:text-white"
            >
              New Text
            </button>
            <button
              type="button"
              onClick={() => resetGame(duration, promptIndex)}
              className="rounded-xl bg-[#facc15] px-4 py-2 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047]"
            >
              Restart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
