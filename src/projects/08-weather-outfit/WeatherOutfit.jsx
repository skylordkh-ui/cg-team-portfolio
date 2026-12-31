import { useState, useEffect } from 'react';

const STORAGE_KEY = 'cg_weather_outfit_v1';

const QUICK_CITIES = [
  { name: 'Bangkok', lat: 13.7563, lon: 100.5018 },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: 'London', lat: 51.5072, lon: -0.1276 },
  { name: 'New York', lat: 40.7128, lon: -74.006 },
];

function getWeatherLabel(code) {
  if (code === 0) return { label: 'Clear Sky', icon: '☀️', rainy: false };
  if (code <= 3) return { label: 'Partly Cloudy', icon: '⛅', rainy: false };
  if (code <= 48) return { label: 'Foggy', icon: '🌫️', rainy: false };
  if (code <= 67) return { label: 'Rainy', icon: '🌧️', rainy: true };
  if (code <= 77) return { label: 'Snowy', icon: '❄️', rainy: false };
  if (code <= 82) return { label: 'Rain Showers', icon: '🌦️', rainy: true };
  return { label: 'Thunderstorm', icon: '⛈️', rainy: true };
}

function getOutfitAdvice(tempC, rainy, windKmh) {
  const items = [];
  if (tempC >= 28) {
    items.push({ part: 'Top', suggestion: 'Light T-shirt or breathable linen shirt' });
    items.push({ part: 'Bottom', suggestion: 'Shorts or light cotton pants' });
    items.push({ part: 'Shoes', suggestion: 'Sneakers or sandals' });
  } else if (tempC >= 20) {
    items.push({ part: 'Top', suggestion: 'T-shirt or light long-sleeve' });
    items.push({ part: 'Bottom', suggestion: 'Jeans or chinos' });
    items.push({ part: 'Shoes', suggestion: 'Everyday sneakers' });
  } else if (tempC >= 12) {
    items.push({ part: 'Top', suggestion: 'Sweater or light jacket over a tee' });
    items.push({ part: 'Bottom', suggestion: 'Jeans or warm trousers' });
    items.push({ part: 'Shoes', suggestion: 'Closed-toe sneakers or boots' });
  } else {
    items.push({ part: 'Top', suggestion: 'Warm coat + sweater or hoodie' });
    items.push({ part: 'Bottom', suggestion: 'Thick pants or thermal layer' });
    items.push({ part: 'Shoes', suggestion: 'Warm boots with thick socks' });
  }

  const extras = [];
  if (rainy) extras.push('Umbrella or rain jacket');
  if (tempC >= 25 && !rainy) extras.push('Sunglasses & water bottle');
  if (windKmh >= 25) extras.push('Windbreaker');
  if (tempC < 10) extras.push('Scarf or beanie');
  if (extras.length === 0) extras.push('No extra gear needed');

  return { items, extras };
}

export default function WeatherOutfit() {
  const [unit, setUnit] = useState('C'); // 'C' | 'F'
  const [cityInput, setCityInput] = useState('');
  const [activeCity, setActiveCity] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return QUICK_CITIES[0];
  });

  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activeCity));
    } catch {
      // ignore
    }
  }, [activeCity]);

  useEffect(() => {
    let cancelled = false;
    async function fetchWeather() {
      setLoading(true);
      setError('');
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${activeCity.lat}&longitude=${activeCity.lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Could not load weather');
        const data = await res.json();
        if (!cancelled) setWeather(data);
      } catch {
        if (!cancelled) setError('Could not load weather. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchWeather();
    return () => {
      cancelled = true;
    };
  }, [activeCity]);

  const handleSearchCity = async (e) => {
    e.preventDefault();
    if (!cityInput.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityInput.trim()
        )}&count=1&language=en&format=json`
      );
      const data = await res.json();
      const hit = data.results?.[0];
      if (!hit) {
        setError(`Could not find "${cityInput.trim()}". Try another city.`);
        setLoading(false);
        return;
      }
      setActiveCity({
        name: `${hit.name}${hit.country_code ? `, ${hit.country_code}` : ''}`,
        lat: hit.latitude,
        lon: hit.longitude,
      });
      setCityInput('');
    } catch {
      setError('Search failed. Please check your connection.');
      setLoading(false);
    }
  };

  const formatTemp = (tempC) => {
    if (unit === 'F') return `${Math.round((tempC * 9) / 5 + 32)}°F`;
    return `${Math.round(tempC)}°C`;
  };

  const currentTemp = weather?.current?.temperature_2m ?? 24;
  const currentCode = weather?.current?.weather_code ?? 0;
  const currentWind = weather?.current?.wind_speed_10m ?? 10;
  const condition = getWeatherLabel(currentCode);
  const outfit = getOutfitAdvice(currentTemp, condition.rainy, currentWind);

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #08 &bull; API &amp; Data
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Weather &amp; Outfit Guide
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Check live weather and see what to wear today.
            </p>
          </div>

          {/* °C / °F Toggle */}
          <div className="flex self-start rounded-xl bg-[#111827] p-1">
            {['C', 'F'].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-colors ${
                  unit === u
                    ? 'bg-[#facc15] text-[#0a0a0f]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                °{u}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Quick Cities */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form onSubmit={handleSearchCity} className="flex flex-1 gap-2">
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Search any city (e.g. Seoul, Paris)..."
              className="w-full rounded-xl border border-gray-800 bg-[#111827] px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#facc15] px-5 py-2.5 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047]"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_CITIES.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setActiveCity(c)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  activeCity.name === c.name
                    ? 'bg-[#facc15]/20 text-[#facc15] ring-1 ring-[#facc15]/50'
                    : 'border border-gray-800 bg-[#111827] text-gray-300 hover:text-white'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* Current Weather + Outfit Advice */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Weather Card */}
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Current Weather
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-white">
              {activeCity.name}
            </h2>

            {loading && !weather ? (
              <p className="py-10 text-sm text-gray-400">Loading weather...</p>
            ) : (
              <div className="mt-6 flex items-center justify-between">
                <div>
                  <p className="text-5xl font-extrabold text-[#facc15]">
                    {formatTemp(currentTemp)}
                  </p>
                  <p className="mt-2 text-sm font-medium text-gray-200">
                    {condition.label}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Wind: {Math.round(currentWind)} km/h
                  </p>
                </div>
                <span className="text-6xl" aria-hidden="true">
                  {condition.icon}
                </span>
              </div>
            )}
          </div>

          {/* Outfit Recommender */}
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6 lg:col-span-7">
            <h2 className="text-lg font-bold text-white">What to Wear Today</h2>
            <p className="mt-0.5 text-xs text-gray-400">
              Matched to {formatTemp(currentTemp)} and {condition.label.toLowerCase()}.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {outfit.items.map((item) => (
                <div
                  key={item.part}
                  className="rounded-xl border border-gray-800 bg-[#0a0a0f]/80 p-3.5"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#facc15]">
                    {item.part}
                  </p>
                  <p className="mt-1 text-sm text-gray-200">{item.suggestion}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-[#facc15]/20 bg-[#facc15]/5 px-4 py-3">
              <span className="text-xs font-bold text-[#facc15]">Extras: </span>
              <span className="text-xs text-gray-200">
                {outfit.extras.join(' • ')}
              </span>
            </div>
          </div>
        </div>

        {/* 5-Day Forecast */}
        {weather?.daily && (
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-400">
              5-Day Forecast
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {weather.daily.time.map((day, idx) => {
                const info = getWeatherLabel(weather.daily.weather_code[idx]);
                const maxT = weather.daily.temperature_2m_max[idx];
                const minT = weather.daily.temperature_2m_min[idx];
                const label = new Date(day + 'T00:00:00').toLocaleDateString(
                  'en-US',
                  { weekday: 'short' }
                );

                return (
                  <div
                    key={day}
                    className="rounded-xl border border-gray-800 bg-[#0a0a0f]/70 p-4 text-center"
                  >
                    <p className="text-xs font-bold text-gray-300">{label}</p>
                    <p className="my-2 text-2xl" aria-hidden="true">
                      {info.icon}
                    </p>
                    <p className="text-sm font-bold text-white">
                      {formatTemp(maxT)}{' '}
                      <span className="font-normal text-gray-500">
                        / {formatTemp(minT)}
                      </span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
