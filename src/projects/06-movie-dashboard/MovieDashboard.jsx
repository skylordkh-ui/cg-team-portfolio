import { useState, useEffect, useMemo } from 'react';

const STORAGE_KEY = 'cg_movie_dashboard_v1';

const INITIAL_TITLES = [
  {
    id: 'm1',
    title: 'Interstellar',
    type: 'Movie',
    year: 2014,
    genre: 'Sci-Fi',
    rating: 8.7,
    duration: '2h 49m',
    platform: 'Prime Video',
    trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
    accent: 'from-amber-500/30 to-indigo-900/60',
    overview: 'A team of explorers travels through a wormhole in space to save humanity.',
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
  },
  {
    id: 'm2',
    title: 'Spider-Man: Into the Spider-Verse',
    type: 'Movie',
    year: 2018,
    genre: 'Animation',
    rating: 8.4,
    duration: '1h 57m',
    platform: 'Netflix',
    trailerUrl: 'https://www.youtube.com/embed/g4Hbz2jLxvQ',
    accent: 'from-rose-500/30 to-purple-900/60',
    overview: 'Teen Miles Morales becomes Spider-Man and teams up with heroes from other dimensions.',
    cast: ['Shameik Moore', 'Jake Johnson', 'Hailee Steinfeld'],
  },
  {
    id: 'm3',
    title: 'The Bear',
    type: 'TV Show',
    year: 2022,
    genre: 'Drama',
    rating: 8.6,
    duration: '3 Seasons',
    platform: 'HBO Max',
    trailerUrl: 'https://www.youtube.com/embed/yBcaq0b4k0Q',
    accent: 'from-emerald-500/30 to-slate-900/60',
    overview: 'A young fine-dining chef returns home to run his family sandwich shop in Chicago.',
    cast: ['Jeremy Allen White', 'Ayo Edebiri', 'Ebon Moss-Bachrach'],
  },
  {
    id: 'm4',
    title: 'Dune: Part Two',
    type: 'Movie',
    year: 2024,
    genre: 'Sci-Fi',
    rating: 8.5,
    duration: '2h 46m',
    platform: 'HBO Max',
    trailerUrl: 'https://www.youtube.com/embed/Way9Dexny3w',
    accent: 'from-yellow-500/30 to-orange-900/60',
    overview: 'Paul Atreides unites with the Fremen on Arrakis to avenge his family and shape the future.',
    cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson'],
  },
  {
    id: 'm5',
    title: 'Ted Lasso',
    type: 'TV Show',
    year: 2020,
    genre: 'Comedy',
    rating: 8.8,
    duration: '3 Seasons',
    platform: 'Prime Video',
    trailerUrl: 'https://www.youtube.com/embed/3u7EIiohs6U',
    accent: 'from-sky-500/30 to-blue-900/60',
    overview: 'An upbeat American football coach is hired to manage a British soccer team.',
    cast: ['Jason Sudeikis', 'Hannah Waddingham', 'Brett Goldstein'],
  },
  {
    id: 'm6',
    title: 'Mad Max: Fury Road',
    type: 'Movie',
    year: 2015,
    genre: 'Action',
    rating: 8.1,
    duration: '2h 0m',
    platform: 'Netflix',
    trailerUrl: 'https://www.youtube.com/embed/hEJnMQG9ev8',
    accent: 'from-orange-500/30 to-red-950/60',
    overview: 'In a desert wasteland, Furiosa and Max race across the sands to escape a tyrant.',
    cast: ['Tom Hardy', 'Charlize Theron', 'Nicholas Hoult'],
  },
  {
    id: 'm7',
    title: 'Spirited Away',
    type: 'Movie',
    year: 2001,
    genre: 'Animation',
    rating: 8.6,
    duration: '2h 5m',
    platform: 'HBO Max',
    trailerUrl: 'https://www.youtube.com/embed/ByXuk9QqQkk',
    accent: 'from-teal-500/30 to-cyan-950/60',
    overview: 'A young girl enters a magical spirit world and must find courage to free her parents.',
    cast: ['Rumi Hiiragi', 'Miyu Irino', 'Mari Natsuki'],
  },
  {
    id: 'm8',
    title: 'Severance',
    type: 'TV Show',
    year: 2022,
    genre: 'Sci-Fi',
    rating: 8.7,
    duration: '2 Seasons',
    platform: 'Prime Video',
    trailerUrl: 'https://www.youtube.com/embed/xEQP4VVuyrY',
    accent: 'from-cyan-500/30 to-slate-900/60',
    overview: 'Office workers undergo a procedure that splits their work memories from their personal lives.',
    cast: ['Adam Scott', 'Britt Lower', 'John Turturro'],
  },
  {
    id: 'm9',
    title: 'Parasite',
    type: 'Movie',
    year: 2019,
    genre: 'Drama',
    rating: 8.5,
    duration: '2h 12m',
    platform: 'Netflix',
    trailerUrl: 'https://www.youtube.com/embed/5xH0HfJHsaY',
    accent: 'from-lime-500/30 to-emerald-950/60',
    overview: 'A struggling family schemes to work for a wealthy household with unexpected twists.',
    cast: ['Song Kang-ho', 'Choi Woo-shik', 'Park So-dam'],
  },
  {
    id: 'm10',
    title: 'The Grand Budapest Hotel',
    type: 'Movie',
    year: 2014,
    genre: 'Comedy',
    rating: 8.1,
    duration: '1h 39m',
    platform: 'Prime Video',
    trailerUrl: 'https://www.youtube.com/embed/1Fg5iWmQjwk',
    accent: 'from-pink-500/30 to-rose-950/60',
    overview: 'A famous hotel concierge and his lobby boy get caught up in a stolen painting mystery.',
    cast: ['Ralph Fiennes', 'Tony Revolori', 'Saoirse Ronan'],
  },
];

const GENRES = ['All', 'Sci-Fi', 'Drama', 'Action', 'Comedy', 'Animation'];
const PLATFORMS = ['All', 'Netflix', 'HBO Max', 'Prime Video'];

export default function MovieDashboard() {
  const [titles, setTitles] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).titles || INITIAL_TITLES;
    } catch {
      // ignore
    }
    return INITIAL_TITLES;
  });

  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).watchlist || ['m1', 'm8'];
    } catch {
      // ignore
    }
    return ['m1', 'm8'];
  });

  const [watched, setWatched] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).watched || [];
    } catch {
      // ignore
    }
    return [];
  });

  const [userRatings, setUserRatings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).userRatings || {};
    } catch {
      // ignore
    }
    return {};
  });

  const [activeTab, setActiveTab] = useState('explore'); // 'explore' | 'watchlist' | 'watched'
  const [typeFilter, setTypeFilter] = useState('All');
  const [genreFilter, setGenreFilter] = useState('All');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [sortBy, setSortBy] = useState('rating'); // 'rating' | 'year' | 'title'
  const [search, setSearch] = useState('');
  const [selectedTitle, setSelectedTitle] = useState(null);

  // Add Title modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('Movie');
  const [newGenre, setNewGenre] = useState('Drama');
  const [newYear, setNewYear] = useState('2025');
  const [newRating, setNewRating] = useState('8.0');
  const [newOverview, setNewOverview] = useState('');

  // Online search (TVMaze API - free, no key needed)
  const [onlineQuery, setOnlineQuery] = useState('');
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState('');
  const [onlineResults, setOnlineResults] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ titles, watchlist, watched, userRatings })
      );
    } catch {
      // ignore
    }
  }, [titles, watchlist, watched, userRatings]);

  const toggleWatchlist = (id) => {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleWatched = (id) => {
    setWatched((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const setMyRating = (id, stars) => {
    setUserRatings((prev) => ({ ...prev, [id]: stars }));
    if (!watched.includes(id)) {
      setWatched((prev) => [...prev, id]);
    }
  };

  const handleSearchOnline = async (e) => {
    e.preventDefault();
    const q = onlineQuery.trim();
    if (!q) return;
    setOnlineLoading(true);
    setOnlineStatus('');
    try {
      const res = await fetch(
        `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        setOnlineStatus(`No online shows found for "${q}".`);
        setOnlineLoading(false);
        return;
      }

      const mapped = data.slice(0, 6).map(({ show }) => {
        const cleanOverview = (show.summary || '')
          .replace(/<[^>]+>/g, '')
          .trim();
        return {
          id: `tvmaze-${show.id}`,
          title: show.name,
          type: 'TV Show',
          year: show.premiered ? parseInt(show.premiered.slice(0, 4), 10) : 2024,
          genre: show.genres?.[0] || 'Drama',
          rating: show.rating?.average || 7.5,
          duration: show.averageRuntime ? `${show.averageRuntime}m / ep` : 'Series',
          accent: 'from-sky-500/30 to-indigo-950/60',
          overview: cleanOverview || 'Fetched from TVMaze.',
          cast: [show.network?.name || show.webChannel?.name || 'TVMaze'],
        };
      });

      setOnlineResults(mapped);
      setOnlineStatus(`Found ${mapped.length} shows for "${q}". Pick any to save:`);
      setOnlineQuery('');
    } catch {
      setOnlineStatus('Could not reach TVMaze. Please try again.');
    } finally {
      setOnlineLoading(false);
    }
  };

  const handleAddTitle = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      type: newType,
      year: parseInt(newYear, 10) || 2025,
      genre: newGenre,
      rating: Math.min(10, Math.max(1, parseFloat(newRating) || 8.0)),
      duration: newType === 'Movie' ? '2h 0m' : '1 Season',
      accent: 'from-amber-500/30 to-slate-900/60',
      overview: newOverview.trim() || 'Added to your personal movie dashboard.',
      cast: ['Custom Entry'],
    };
    setTitles((prev) => [created, ...prev]);
    setWatchlist((prev) => [created.id, ...prev]);
    setNewTitle('');
    setNewOverview('');
    setShowAddModal(false);
  };

  const visibleTitles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return titles
      .filter((item) => {
        if (activeTab === 'watchlist' && !watchlist.includes(item.id)) return false;
        if (activeTab === 'watched' && !watched.includes(item.id)) return false;
        if (typeFilter !== 'All' && item.type !== typeFilter) return false;
        if (genreFilter !== 'All' && item.genre !== genreFilter) return false;
        if (platformFilter !== 'All' && item.platform !== platformFilter) return false;
        if (
          q &&
          !item.title.toLowerCase().includes(q) &&
          !item.genre.toLowerCase().includes(q) &&
          !item.cast.some((c) => c.toLowerCase().includes(q))
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'year') return b.year - a.year;
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return b.rating - a.rating;
      });
  }, [titles, watchlist, watched, activeTab, typeFilter, genreFilter, platformFilter, sortBy, search]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #06 &bull; API &amp; Data
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Movie &amp; TV Discovery
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Browse movies and shows, save your watchlist, and rate what you watch.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="self-start rounded-xl bg-[#facc15] px-4 py-2.5 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047]"
          >
            + Add Movie / Show
          </button>
        </div>

        {/* Netflix-Style Featured Hero Banner */}
        {visibleTitles[0] && (
          <div
            className={`relative overflow-hidden rounded-2xl border border-gray-800 bg-gradient-to-r ${visibleTitles[0].accent} p-6 sm:p-10`}
          >
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-[#facc15] px-2.5 py-0.5 text-[#0a0a0f]">
                  Featured
                </span>
                <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-gray-200">
                  {visibleTitles[0].platform || visibleTitles[0].type}
                </span>
                <span className="text-[#facc15]">
                  ★ {visibleTitles[0].rating.toFixed(1)}
                </span>
                <span className="text-gray-300">
                  {visibleTitles[0].year} &bull; {visibleTitles[0].duration}
                </span>
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {visibleTitles[0].title}
              </h2>

              <p className="text-sm leading-relaxed text-gray-200">
                {visibleTitles[0].overview}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedTitle(visibleTitles[0])}
                  className="rounded-xl bg-[#facc15] px-5 py-2.5 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047]"
                >
                  ▶ Watch Trailer
                </button>
                <button
                  type="button"
                  onClick={() => toggleWatchlist(visibleTitles[0].id)}
                  className="rounded-xl border border-white/20 bg-black/40 px-5 py-2.5 text-xs font-bold text-white hover:border-[#facc15]"
                >
                  {watchlist.includes(visibleTitles[0].id)
                    ? '✓ In Watchlist'
                    : '+ Watchlist'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Online Search (TVMaze API) */}
        <div className="space-y-4 rounded-2xl border border-gray-800 bg-[#111827]/60 p-4">
          <form
            onSubmit={handleSearchOnline}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={onlineQuery}
              onChange={(e) => setOnlineQuery(e.target.value)}
              placeholder="Search real TV shows online (e.g. Breaking Bad, Naruto, Friends)..."
              className="flex-1 rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
            />
            <button
              type="submit"
              disabled={onlineLoading}
              className="rounded-xl bg-[#facc15] px-5 py-2 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047] disabled:opacity-50"
            >
              {onlineLoading ? 'Searching...' : 'Search Online'}
            </button>
            {onlineResults.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setOnlineResults([]);
                  setOnlineStatus('');
                }}
                className="text-xs text-gray-400 hover:text-white"
              >
                Clear Results
              </button>
            )}
          </form>

          {onlineStatus && (
            <p className="text-xs font-medium text-[#facc15]">{onlineStatus}</p>
          )}

          {onlineResults.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {onlineResults.map((item) => {
                const alreadySaved = titles.some((t) => t.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-gray-800 bg-[#0a0a0f]/80 p-3.5"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#facc15]">
                        <span>{item.genre}</span>
                        <span>★ {item.rating.toFixed(1)}</span>
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-gray-400">
                        {item.overview}
                      </p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedTitle(item)}
                        className="flex-1 rounded-lg border border-gray-700 py-1.5 text-xs font-semibold text-gray-200 hover:border-[#facc15]"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        disabled={alreadySaved}
                        onClick={() => {
                          setTitles((prev) => [item, ...prev]);
                          setWatchlist((prev) => [item.id, ...prev]);
                        }}
                        className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
                          alreadySaved
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-[#facc15] text-[#0a0a0f] hover:bg-[#fde047]'
                        }`}
                      >
                        {alreadySaved ? '✓ Saved' : '+ Save'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Main Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
          <div className="flex gap-2">
            {[
              { id: 'explore', label: 'Explore', count: titles.length },
              { id: 'watchlist', label: 'Watchlist', count: watchlist.length },
              { id: 'watched', label: 'Watched', count: watched.length },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#facc15] text-[#0a0a0f]'
                    : 'border border-gray-800 bg-[#111827]/70 text-gray-300 hover:text-white'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {/* Search + Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, genre, or actor..."
              className="rounded-xl border border-gray-800 bg-[#111827] px-3.5 py-2 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort titles"
              className="rounded-xl border border-gray-800 bg-[#111827] px-3 py-2 text-sm text-gray-200 focus:border-[#facc15] focus:outline-none"
            >
              <option value="rating">Top Rated</option>
              <option value="year">Newest</option>
              <option value="title">A &ndash; Z</option>
            </select>
          </div>
        </div>

        {/* Type & Genre Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {GENRES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenreFilter(g)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  genreFilter === g
                    ? 'bg-[#facc15]/20 text-[#facc15] ring-1 ring-[#facc15]/50'
                    : 'bg-[#111827] text-gray-400 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg bg-[#111827] p-1">
              {PLATFORMS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatformFilter(p)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    platformFilter === p
                      ? 'bg-[#facc15] text-[#0a0a0f]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="flex rounded-lg bg-[#111827] p-1">
              {['All', 'Movie', 'TV Show'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    typeFilter === t
                      ? 'bg-[#facc15] text-[#0a0a0f]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid */}
        {visibleTitles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-800 bg-[#111827]/40 py-16 text-center">
            <p className="text-sm text-gray-400">No movies or shows match your filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTitles.map((item) => {
              const inWatchlist = watchlist.includes(item.id);
              const isWatched = watched.includes(item.id);
              const myStars = userRatings[item.id] || 0;

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-800 bg-[#111827]/80 transition-all hover:border-[#facc15]/50"
                >
                  {/* Poster Banner */}
                  <div
                    onClick={() => setSelectedTitle(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedTitle(item)}
                    className={`cursor-pointer bg-gradient-to-br ${item.accent} p-5`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="rounded-full bg-black/40 px-2.5 py-0.5 text-gray-200">
                        {item.type} &bull; {item.genre}
                      </span>
                      <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[#facc15]">
                        ★ {item.rating.toFixed(1)}
                      </span>
                    </div>
                    <h2 className="mt-4 text-xl font-extrabold text-white">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs text-gray-300">
                      {item.year} &bull; {item.duration}
                      {item.platform ? ` • ${item.platform}` : ''}
                    </p>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <p className="line-clamp-2 text-sm text-gray-400">
                      {item.overview}
                    </p>

                    <div className="mt-4 space-y-3">
                      {myStars > 0 && (
                        <p className="text-xs text-[#facc15]">
                          Your rating: {'★'.repeat(myStars)}
                          {'☆'.repeat(5 - myStars)}
                        </p>
                      )}

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => toggleWatchlist(item.id)}
                          className={`flex-1 rounded-xl py-2 text-xs font-bold transition-colors ${
                            inWatchlist
                              ? 'bg-[#facc15] text-[#0a0a0f]'
                              : 'border border-gray-700 bg-[#0a0a0f] text-gray-200 hover:border-[#facc15]'
                          }`}
                        >
                          {inWatchlist ? '✓ Watchlist' : '+ Watchlist'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWatched(item.id)}
                          className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                            isWatched
                              ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                              : 'border border-gray-800 bg-[#0a0a0f] text-gray-400 hover:text-white'
                          }`}
                        >
                          {isWatched ? 'Watched' : 'Mark Seen'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedTitle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedTitle(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-gray-800 bg-[#111827] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#facc15]">
                  {selectedTitle.type} &bull; {selectedTitle.genre} &bull; {selectedTitle.year}
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-white">
                  {selectedTitle.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTitle(null)}
                className="rounded-lg px-2.5 py-1 text-sm text-gray-400 hover:bg-gray-800 hover:text-white"
              >
                Close
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-gray-300">
              {selectedTitle.overview}
            </p>

            {/* Short Video / Trailer Player */}
            <div className="mt-4 overflow-hidden rounded-xl border border-gray-800 bg-black">
              <div className="aspect-video w-full">
                <iframe
                  src={
                    selectedTitle.trailerUrl ||
                    `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(
                      `${selectedTitle.title} official trailer`
                    )}`
                  }
                  title={`${selectedTitle.title} Trailer`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
            <div className="mt-2 flex justify-end">
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  `${selectedTitle.title} official trailer`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#facc15] hover:underline"
              >
                Open trailer on YouTube &rarr;
              </a>
            </div>

            <div className="mt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Cast
              </h3>
              <p className="mt-1 text-sm text-gray-200">
                {selectedTitle.cast.join(', ')}
              </p>
            </div>

            {/* Personal Star Rating */}
            <div className="mt-5 rounded-xl border border-gray-800 bg-[#0a0a0f] p-4">
              <p className="mb-2 text-xs font-semibold text-gray-400">
                Rate this title (auto-marks as Watched)
              </p>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setMyRating(selectedTitle.id, star)}
                    className={`text-2xl transition-transform hover:scale-110 ${
                      (userRatings[selectedTitle.id] || 0) >= star
                        ? 'text-[#facc15]'
                        : 'text-gray-600'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Title Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddTitle}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-gray-800 bg-[#111827] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Add Movie or Show</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-sm text-gray-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Title (e.g. Inception)"
              className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
              >
                <option value="Movie">Movie</option>
                <option value="TV Show">TV Show</option>
              </select>
              <select
                value={newGenre}
                onChange={(e) => setNewGenre(e.target.value)}
                className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
              >
                {GENRES.filter((g) => g !== 'All').map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                placeholder="Year"
                className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
              />
              <input
                type="number"
                step="0.1"
                min="1"
                max="10"
                value={newRating}
                onChange={(e) => setNewRating(e.target.value)}
                placeholder="Rating (1-10)"
                className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
              />
            </div>

            <textarea
              rows={2}
              value={newOverview}
              onChange={(e) => setNewOverview(e.target.value)}
              placeholder="Short description..."
              className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
            />

            <button
              type="submit"
              className="w-full rounded-xl bg-[#facc15] py-2.5 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
            >
              Save to Watchlist
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
