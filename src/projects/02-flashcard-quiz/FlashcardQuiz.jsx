import { useState, useEffect } from 'react';

const STORAGE_KEY = 'cg_flashcard_studio_v1';

const INITIAL_DECKS = [
  {
    id: 'react-basics',
    name: 'React Basics',
    cards: [
      {
        id: 'r1',
        front: 'What is JSX?',
        back: 'A syntax that lets you write HTML-like code inside JavaScript.',
        mastered: false,
      },
      {
        id: 'r2',
        front: 'What does useState do?',
        back: 'It lets a component remember and update data over time.',
        mastered: false,
      },
      {
        id: 'r3',
        front: 'What are props?',
        back: 'Inputs passed from a parent component to a child component.',
        mastered: false,
      },
      {
        id: 'r4',
        front: 'What does useEffect do?',
        back: 'It runs code after render, like fetching data or saving to storage.',
        mastered: false,
      },
    ],
  },
  {
    id: 'spanish-words',
    name: 'Everyday Spanish',
    cards: [
      {
        id: 's1',
        front: 'Hola',
        back: 'Hello',
        mastered: false,
      },
      {
        id: 's2',
        front: 'Gracias',
        back: 'Thank you',
        mastered: false,
      },
      {
        id: 's3',
        front: 'Por favor',
        back: 'Please',
        mastered: false,
      },
      {
        id: 's4',
        front: 'Buenos días',
        back: 'Good morning',
        mastered: false,
      },
    ],
  },
];

export default function FlashcardQuiz() {
  const [decks, setDecks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_DECKS;
  });

  const [activeDeckId, setActiveDeckId] = useState(() => decks[0]?.id || '');
  const [mode, setMode] = useState('study'); // 'study' | 'quiz' | 'manage'
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Quiz state
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // New deck / card forms
  const [newDeckName, setNewDeckName] = useState('');
  const [showNewDeck, setShowNewDeck] = useState(false);
  const [frontInput, setFrontInput] = useState('');
  const [backInput, setBackInput] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
    } catch {
      // ignore storage errors
    }
  }, [decks]);

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0];
  const cards = activeDeck?.cards || [];
  const currentCard = cards[cardIndex] || null;
  const masteredCount = cards.filter((c) => c.mastered).length;

  const selectDeck = (id) => {
    setActiveDeckId(id);
    setCardIndex(0);
    setIsFlipped(false);
    setQuizScore(0);
    setQuizDone(false);
  };

  const handleNextCard = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1 < cards.length ? prev + 1 : 0));
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 >= 0 ? prev - 1 : Math.max(cards.length - 1, 0)));
  };

  const markCard = (mastered) => {
    if (!currentCard) return;
    setDecks((prev) =>
      prev.map((deck) =>
        deck.id === activeDeck.id
          ? {
              ...deck,
              cards: deck.cards.map((c) =>
                c.id === currentCard.id ? { ...c, mastered } : c
              ),
            }
          : deck
      )
    );
    handleNextCard();
  };

  const handleQuizAnswer = (knewIt) => {
    if (knewIt) setQuizScore((s) => s + 1);
    if (cardIndex + 1 >= cards.length) {
      setQuizDone(true);
    } else {
      setIsFlipped(false);
      setCardIndex((i) => i + 1);
    }
  };

  const restartQuiz = () => {
    setCardIndex(0);
    setIsFlipped(false);
    setQuizScore(0);
    setQuizDone(false);
  };

  const handleAddDeck = (e) => {
    e.preventDefault();
    if (!newDeckName.trim()) return;
    const id = `deck-${Date.now()}`;
    setDecks((prev) => [...prev, { id, name: newDeckName.trim(), cards: [] }]);
    setNewDeckName('');
    setShowNewDeck(false);
    selectDeck(id);
    setMode('manage');
  };

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!frontInput.trim() || !backInput.trim() || !activeDeck) return;
    const newCard = {
      id: `card-${Date.now()}`,
      front: frontInput.trim(),
      back: backInput.trim(),
      mastered: false,
    };
    setDecks((prev) =>
      prev.map((d) =>
        d.id === activeDeck.id ? { ...d, cards: [...d.cards, newCard] } : d
      )
    );
    setFrontInput('');
    setBackInput('');
  };

  const handleDeleteCard = (cardId) => {
    setDecks((prev) =>
      prev.map((d) =>
        d.id === activeDeck.id
          ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) }
          : d
      )
    );
    setCardIndex(0);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #02 &bull; Productivity
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Flashcard &amp; Quiz Studio
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Pick a deck, tap the card to flip, and test what you remember.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDecks(INITIAL_DECKS);
              selectDeck(INITIAL_DECKS[0].id);
            }}
            className="self-start rounded-xl border border-gray-800 bg-[#111827]/70 px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
          >
            Reset Decks
          </button>
        </div>

        {/* Deck Picker */}
        <div className="flex flex-wrap items-center gap-2">
          {decks.map((deck) => (
            <button
              key={deck.id}
              type="button"
              onClick={() => selectDeck(deck.id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                deck.id === activeDeck?.id
                  ? 'bg-[#facc15] text-[#0a0a0f]'
                  : 'border border-gray-800 bg-[#111827]/70 text-gray-300 hover:border-[#facc15]/40'
              }`}
            >
              {deck.name} ({deck.cards.length})
            </button>
          ))}

          {showNewDeck ? (
            <form onSubmit={handleAddDeck} className="flex items-center gap-2">
              <input
                type="text"
                autoFocus
                value={newDeckName}
                onChange={(e) => setNewDeckName(e.target.value)}
                placeholder="Deck name..."
                className="rounded-xl border border-gray-700 bg-[#111827] px-3 py-1.5 text-sm text-white focus:border-[#facc15] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#facc15] px-3 py-1.5 text-xs font-bold text-[#0a0a0f]"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowNewDeck(false)}
                className="text-xs text-gray-400 hover:text-white"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowNewDeck(true)}
              className="rounded-xl border border-dashed border-gray-700 px-4 py-2 text-sm font-semibold text-gray-400 hover:border-[#facc15] hover:text-[#facc15]"
            >
              + New Deck
            </button>
          )}
        </div>

        {/* Mode Tabs & Progress */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
          <div className="flex gap-2">
            {[
              { id: 'study', label: 'Study' },
              { id: 'quiz', label: 'Quick Quiz' },
              { id: 'manage', label: 'Edit Cards' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setIsFlipped(false);
                  if (tab.id === 'quiz') restartQuiz();
                }}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  mode === tab.id
                    ? 'bg-[#111827] text-[#facc15] ring-1 ring-[#facc15]/50'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-xs font-medium text-gray-400">
            Mastered:{' '}
            <span className="font-bold text-[#facc15]">
              {masteredCount} / {cards.length}
            </span>
          </div>
        </div>

        {/* STUDY MODE */}
        {mode === 'study' && (
          <div className="space-y-6">
            {cards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-800 bg-[#111827]/40 py-16 text-center">
                <p className="mb-3 text-sm text-gray-400">
                  This deck has no cards yet.
                </p>
                <button
                  type="button"
                  onClick={() => setMode('manage')}
                  className="rounded-xl bg-[#facc15] px-4 py-2 text-sm font-bold text-[#0a0a0f]"
                >
                  Add Your First Card
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>
                    Card {cardIndex + 1} of {cards.length}
                  </span>
                  <span>
                    {currentCard?.mastered ? 'Marked as Got It' : 'Still Practicing'}
                  </span>
                </div>

                {/* Flashcard */}
                <button
                  type="button"
                  onClick={() => setIsFlipped((f) => !f)}
                  className="flex min-h-[240px] w-full flex-col items-center justify-center rounded-2xl border border-gray-800 bg-[#111827]/90 p-8 text-center shadow-xl transition-all duration-200 hover:border-[#facc15]/60 focus:outline-none focus:ring-2 focus:ring-[#facc15]"
                >
                  <span className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#facc15]">
                    {isFlipped ? 'Answer' : 'Question'}
                  </span>
                  <p className="text-xl font-bold text-white sm:text-2xl">
                    {isFlipped ? currentCard.back : currentCard.front}
                  </p>
                  <span className="mt-6 text-xs text-gray-500">
                    Click card to flip
                  </span>
                </button>

                {/* Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handlePrevCard}
                      className="rounded-xl border border-gray-800 bg-[#111827] px-4 py-2.5 text-sm font-semibold text-gray-300 hover:text-white"
                    >
                      &larr; Prev
                    </button>
                    <button
                      type="button"
                      onClick={handleNextCard}
                      className="rounded-xl border border-gray-800 bg-[#111827] px-4 py-2.5 text-sm font-semibold text-gray-300 hover:text-white"
                    >
                      Next &rarr;
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => markCard(false)}
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                      Need Practice
                    </button>
                    <button
                      type="button"
                      onClick={() => markCard(true)}
                      className="rounded-xl bg-[#facc15] px-5 py-2.5 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
                    >
                      Got It!
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* QUIZ MODE */}
        {mode === 'quiz' && (
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-8 text-center">
            {cards.length === 0 ? (
              <p className="text-sm text-gray-400">
                Add at least 1 card to start a quiz.
              </p>
            ) : quizDone ? (
              <div className="space-y-4 py-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#facc15]">
                  Quiz Complete
                </p>
                <h2 className="text-3xl font-extrabold text-white">
                  You got {quizScore} out of {cards.length}!
                </h2>
                <button
                  type="button"
                  onClick={restartQuiz}
                  className="rounded-xl bg-[#facc15] px-6 py-2.5 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <p className="text-xs text-gray-400">
                  Question {cardIndex + 1} of {cards.length}
                </p>
                <h2 className="text-2xl font-bold text-white">
                  {currentCard.front}
                </h2>

                {isFlipped ? (
                  <div className="space-y-6">
                    <div className="rounded-xl border border-[#facc15]/30 bg-[#0a0a0f] p-4 text-base text-gray-200">
                      {currentCard.back}
                    </div>
                    <p className="text-xs text-gray-400">Did you get it right?</p>
                    <div className="flex justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleQuizAnswer(false)}
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-2.5 text-sm font-semibold text-rose-300"
                      >
                        Not Yet
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuizAnswer(true)}
                        className="rounded-xl bg-[#facc15] px-6 py-2.5 text-sm font-bold text-[#0a0a0f]"
                      >
                        Yes, I Knew It!
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsFlipped(true)}
                    className="rounded-xl bg-[#facc15] px-6 py-2.5 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
                  >
                    Show Answer
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* MANAGE CARDS MODE */}
        {mode === 'manage' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddCard}
              className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6"
            >
              <h2 className="mb-4 text-base font-bold text-white">
                Add a New Card to {activeDeck?.name}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={frontInput}
                  onChange={(e) => setFrontInput(e.target.value)}
                  placeholder="Front (Question or Word)"
                  className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={backInput}
                  onChange={(e) => setBackInput(e.target.value)}
                  placeholder="Back (Answer or Meaning)"
                  className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="mt-4 rounded-xl bg-[#facc15] px-5 py-2 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
              >
                Add Card
              </button>
            </form>

            <div className="divide-y divide-gray-800 rounded-2xl border border-gray-800 bg-[#111827]/60">
              {cards.length === 0 ? (
                <p className="p-6 text-center text-sm text-gray-500">
                  No cards in this deck yet.
                </p>
              ) : (
                cards.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-4 p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-white">{c.front}</p>
                      <p className="text-sm text-gray-400">{c.back}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCard(c.id)}
                      className="rounded-lg px-3 py-1 text-xs font-medium text-gray-500 hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
