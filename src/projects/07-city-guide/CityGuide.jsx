import { useState, useEffect, useMemo } from 'react';

const STORAGE_KEY = 'cg_city_guide_v1';

const CITIES = [
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    currency: 'JPY (¥)',
    language: 'Japanese',
    bestTime: 'Mar - May, Oct - Nov',
    transitTip: 'Get a Suica or Pasmo card for trains and convenience stores.',
    spots: [
      {
        id: 'tk1',
        name: 'Senso-ji Temple',
        category: 'Sights',
        area: 'Asakusa',
        cost: 'Free',
        tip: 'Visit early morning to avoid crowds and walk Nakamise Street.',
      },
      {
        id: 'tk2',
        name: 'Tsukiji Outer Market',
        category: 'Food',
        area: 'Tsukiji',
        cost: '$$',
        tip: 'Try fresh tamagoyaki, sushi skewers, and matcha sweets.',
      },
      {
        id: 'tk3',
        name: 'Yoyogi Park',
        category: 'Parks',
        area: 'Shibuya',
        cost: 'Free',
        tip: 'Great for a quiet walk right next to Meiji Shrine.',
      },
      {
        id: 'tk4',
        name: 'Shibuya Crossing & Loft',
        category: 'Shopping',
        area: 'Shibuya',
        cost: '$',
        tip: 'Watch the crossing from above, then browse stationery at Loft.',
      },
    ],
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    currency: 'EUR (€)',
    language: 'French',
    bestTime: 'Apr - Jun, Sep - Oct',
    transitTip: 'Use the Metro with a Navigo Easy pass for quick rides.',
    spots: [
      {
        id: 'pr1',
        name: 'Louvre Museum',
        category: 'Sights',
        area: '1st Arr.',
        cost: '$$',
        tip: 'Book a timed ticket online and enter via Carrousel du Louvre.',
      },
      {
        id: 'pr2',
        name: 'Rue Cler Market Street',
        category: 'Food',
        area: '7th Arr.',
        cost: '$',
        tip: 'Pick up fresh croissants, cheese, and fruit for a picnic.',
      },
      {
        id: 'pr3',
        name: 'Jardin du Luxembourg',
        category: 'Parks',
        area: '6th Arr.',
        cost: 'Free',
        tip: 'Relax in the iconic green chairs around the central fountain.',
      },
      {
        id: 'pr4',
        name: 'Le Marais Boutiques',
        category: 'Shopping',
        area: '3rd & 4th Arr.',
        cost: '$$',
        tip: 'Walkable streets full of local shops, art, and falafel spots.',
      },
    ],
  },
  {
    id: 'nyc',
    name: 'New York',
    country: 'USA',
    currency: 'USD ($)',
    language: 'English',
    bestTime: 'May - Jun, Sep - Nov',
    transitTip: 'Tap any contactless card or phone at Subway turnstiles.',
    spots: [
      {
        id: 'ny1',
        name: 'Central Park',
        category: 'Parks',
        area: 'Manhattan',
        cost: 'Free',
        tip: 'Walk from Bethesda Terrace to Bow Bridge for classic views.',
      },
      {
        id: 'ny2',
        name: 'Chelsea Market',
        category: 'Food',
        area: 'Chelsea',
        cost: '$',
        tip: 'Indoor food hall with tacos, noodles, and bakeries.',
      },
      {
        id: 'ny3',
        name: 'The High Line',
        category: 'Sights',
        area: 'West Side',
        cost: 'Free',
        tip: 'Elevated park built on old rail tracks with river views.',
      },
      {
        id: 'ny4',
        name: 'SoHo Cast-Iron District',
        category: 'Shopping',
        area: 'SoHo',
        cost: '$$',
        tip: 'Great architecture, flagship stores, and cozy cafes.',
      },
    ],
  },
];

const CATEGORIES = ['All', 'Sights', 'Food', 'Parks', 'Shopping'];

export default function CityGuide() {
  const [activeCityId, setActiveCityId] = useState('tokyo');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const [savedTrips, setSavedTrips] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).savedTrips || { tokyo: ['tk1', 'tk2'] };
    } catch {
      // ignore
    }
    return { tokyo: ['tk1', 'tk2'] };
  });

  const [customSpots, setCustomSpots] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).customSpots || {};
    } catch {
      // ignore
    }
    return {};
  });

  // Add custom spot modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [spotName, setSpotName] = useState('');
  const [spotCategory, setSpotCategory] = useState('Food');
  const [spotArea, setSpotArea] = useState('');
  const [spotTip, setSpotTip] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ savedTrips, customSpots })
      );
    } catch {
      // ignore
    }
  }, [savedTrips, customSpots]);

  const activeCity = CITIES.find((c) => c.id === activeCityId) || CITIES[0];

  const allCitySpots = useMemo(() => {
    const extras = customSpots[activeCity.id] || [];
    return [...extras, ...activeCity.spots];
  }, [activeCity, customSpots]);

  const filteredSpots = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCitySpots.filter((spot) => {
      const matchesCat = category === 'All' || spot.category === category;
      const matchesSearch =
        !q ||
        spot.name.toLowerCase().includes(q) ||
        spot.area.toLowerCase().includes(q) ||
        spot.tip.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [allCitySpots, category, search]);

  const cityTripIds = savedTrips[activeCity.id] || [];
  const tripSpots = cityTripIds
    .map((id) => allCitySpots.find((s) => s.id === id))
    .filter(Boolean);

  const toggleTripSpot = (spotId) => {
    setSavedTrips((prev) => {
      const current = prev[activeCity.id] || [];
      const next = current.includes(spotId)
        ? current.filter((id) => id !== spotId)
        : [...current, spotId];
      return { ...prev, [activeCity.id]: next };
    });
  };

  const handleAddCustomSpot = (e) => {
    e.preventDefault();
    if (!spotName.trim()) return;
    const created = {
      id: `custom-${Date.now()}`,
      name: spotName.trim(),
      category: spotCategory,
      area: spotArea.trim() || 'City Center',
      cost: '$',
      tip: spotTip.trim() || 'Added to your personal city guide.',
    };

    setCustomSpots((prev) => ({
      ...prev,
      [activeCity.id]: [created, ...(prev[activeCity.id] || [])],
    }));
    setSavedTrips((prev) => ({
      ...prev,
      [activeCity.id]: [created.id, ...(prev[activeCity.id] || [])],
    }));

    setSpotName('');
    setSpotArea('');
    setSpotTip('');
    setShowAddModal(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #07 &bull; API &amp; Data
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              City &amp; Travel Guide
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Pick a city, explore top spots, and save places to your trip list.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="self-start rounded-xl bg-[#facc15] px-4 py-2.5 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047]"
          >
            + Add Custom Spot
          </button>
        </div>

        {/* City Picker */}
        <div className="flex flex-wrap gap-2">
          {CITIES.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => {
                setActiveCityId(city.id);
                setCategory('All');
                setSearch('');
              }}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-colors ${
                city.id === activeCity.id
                  ? 'bg-[#facc15] text-[#0a0a0f]'
                  : 'border border-gray-800 bg-[#111827]/70 text-gray-300 hover:text-white'
              }`}
            >
              {city.name}, {city.country}
            </button>
          ))}
        </div>

        {/* Quick City Info */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-gray-800 bg-[#111827]/80 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Currency
            </p>
            <p className="mt-1 text-sm font-bold text-white">{activeCity.currency}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Language
            </p>
            <p className="mt-1 text-sm font-bold text-white">{activeCity.language}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Best Time
            </p>
            <p className="mt-1 text-sm font-bold text-white">{activeCity.bestTime}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#facc15]">
              Transit Tip
            </p>
            <p className="mt-1 text-xs text-gray-300">{activeCity.transitTip}</p>
          </div>
        </div>

        {/* Main Grid: Spots + My Trip */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Spots List */}
          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      category === cat
                        ? 'bg-[#facc15] text-[#0a0a0f]'
                        : 'border border-gray-800 bg-[#111827] text-gray-300 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search spots or area..."
                className="rounded-xl border border-gray-800 bg-[#111827] px-3.5 py-2 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
              />
            </div>

            {filteredSpots.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-gray-800 py-12 text-center text-sm text-gray-500">
                No spots match your search.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredSpots.map((spot) => {
                  const isSaved = cityTripIds.includes(spot.id);
                  return (
                    <div
                      key={spot.id}
                      className="flex flex-col justify-between rounded-2xl border border-gray-800 bg-[#111827]/70 p-5"
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="rounded-full bg-[#facc15]/10 px-2.5 py-0.5 font-semibold text-[#facc15]">
                            {spot.category}
                          </span>
                          <span className="text-gray-400">
                            {spot.area} &bull; {spot.cost}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white">{spot.name}</h3>
                        <p className="mt-2 text-xs leading-relaxed text-gray-400">
                          {spot.tip}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleTripSpot(spot.id)}
                        className={`mt-4 w-full rounded-xl py-2 text-xs font-bold transition-colors ${
                          isSaved
                            ? 'bg-[#facc15] text-[#0a0a0f]'
                            : 'border border-gray-700 bg-[#0a0a0f] text-gray-200 hover:border-[#facc15]'
                        }`}
                      >
                        {isSaved ? '✓ Saved to Trip' : '+ Add to Trip'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* My Trip Itinerary */}
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">
                  My {activeCity.name} Trip
                </h2>
                <p className="text-xs text-gray-400">
                  {tripSpots.length} {tripSpots.length === 1 ? 'place' : 'places'} saved
                </p>
              </div>
            </div>

            {tripSpots.length === 0 ? (
              <p className="py-10 text-center text-sm text-gray-500">
                Click &ldquo;+ Add to Trip&rdquo; on any spot to build your plan.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {tripSpots.map((spot, idx) => (
                  <li
                    key={spot.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gray-800 bg-[#0a0a0f]/80 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {idx + 1}. {spot.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {spot.category} &bull; {spot.area}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleTripSpot(spot.id)}
                      className="text-xs text-gray-500 hover:text-rose-400"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Add Custom Spot Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddCustomSpot}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-gray-800 bg-[#111827] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                Add Spot in {activeCity.name}
              </h2>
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
              value={spotName}
              onChange={(e) => setSpotName(e.target.value)}
              placeholder="Place name (e.g. Ichiran Ramen)"
              className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                value={spotCategory}
                onChange={(e) => setSpotCategory(e.target.value)}
                className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={spotArea}
                onChange={(e) => setSpotArea(e.target.value)}
                placeholder="Area (e.g. Shinjuku)"
                className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
              />
            </div>

            <textarea
              rows={2}
              value={spotTip}
              onChange={(e) => setSpotTip(e.target.value)}
              placeholder="Quick tip or note..."
              className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
            />

            <button
              type="submit"
              className="w-full rounded-xl bg-[#facc15] py-2.5 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
            >
              Save Spot
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
