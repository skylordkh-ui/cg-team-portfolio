import { useState, useEffect, useMemo } from 'react';

const STORAGE_KEY = 'cg_recipe_planner_v1';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const INITIAL_RECIPES = [
  {
    id: 'r1',
    name: 'Garlic Butter Pasta',
    tag: 'Quick',
    time: '15 min',
    ingredients: ['200g Pasta', '3 cloves Garlic', '2 tbsp Butter', 'Parmesan cheese', 'Parsley'],
    steps: [
      'Boil pasta in salted water until tender.',
      'Melt butter in a pan and cook chopped garlic for 1 minute.',
      'Toss pasta in the garlic butter and top with parmesan.',
    ],
  },
  {
    id: 'r2',
    name: 'Avocado Egg Toast',
    tag: 'Healthy',
    time: '10 min',
    ingredients: ['2 slices Bread', '1 Avocado', '2 Eggs', 'Salt & Pepper', 'Lemon juice'],
    steps: [
      'Toast the bread slices until golden.',
      'Mash avocado with lemon juice, salt, and pepper.',
      'Top toast with avocado and fried or poached eggs.',
    ],
  },
  {
    id: 'r3',
    name: 'Chicken Stir-Fry',
    tag: 'Healthy',
    time: '20 min',
    ingredients: ['300g Chicken breast', '1 Bell pepper', '1 cup Broccoli', '2 tbsp Soy sauce', '1 cup Rice'],
    steps: [
      'Cook rice according to package instructions.',
      'Stir-fry sliced chicken in a hot pan until cooked through.',
      'Add veggies and soy sauce; cook 4 minutes and serve over rice.',
    ],
  },
  {
    id: 'r4',
    name: 'Creamy Tomato Soup',
    tag: 'Comfort',
    time: '25 min',
    ingredients: ['1 can Crushed tomatoes', '1 Onion', '1 cup Broth', '1/4 cup Cream', '2 tbsp Olive oil'],
    steps: [
      'Cook chopped onion in olive oil until soft.',
      'Add tomatoes and broth; simmer for 15 minutes.',
      'Blend until smooth and stir in cream.',
    ],
  },
  {
    id: 'r5',
    name: 'Berry Yogurt Bowl',
    tag: 'Quick',
    time: '5 min',
    ingredients: ['1 cup Greek yogurt', '1/2 cup Mixed berries', '2 tbsp Granola', '1 tsp Honey'],
    steps: [
      'Spoon yogurt into a bowl.',
      'Top with berries and granola.',
      'Drizzle with honey and enjoy.',
    ],
  },
  {
    id: 'r6',
    name: 'Beef Tacos',
    tag: 'Comfort',
    time: '20 min',
    ingredients: ['300g Ground beef', '6 Taco shells', '1 Tomato', '1/2 cup Shredded cheese', 'Lettuce'],
    steps: [
      'Brown ground beef in a skillet and season with salt and pepper.',
      'Warm taco shells in the oven or pan.',
      'Fill shells with beef, diced tomato, lettuce, and cheese.',
    ],
  },
];

export default function RecipePlanner() {
  const [recipes, setRecipes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).recipes || INITIAL_RECIPES;
    } catch {
      // ignore
    }
    return INITIAL_RECIPES;
  });

  const [mealPlan, setMealPlan] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).mealPlan || {};
    } catch {
      // ignore
    }
    return { Mon: 'r1', Wed: 'r3' };
  });

  const [checkedItems, setCheckedItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).checkedItems || {};
    } catch {
      // ignore
    }
    return {};
  });

  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('All');
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [viewingRecipe, setViewingRecipe] = useState(null);

  // Add Recipe modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTag, setNewTag] = useState('Quick');
  const [newTime, setNewTime] = useState('15 min');
  const [newIngredients, setNewIngredients] = useState('');
  const [newSteps, setNewSteps] = useState('');
  const [onlineQuery, setOnlineQuery] = useState('');
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState('');
  const [onlineResults, setOnlineResults] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ recipes, mealPlan, checkedItems })
      );
    } catch {
      // ignore
    }
  }, [recipes, mealPlan, checkedItems]);

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      const matchesTag = activeTag === 'All' || r.tag === activeTag;
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q));
      return matchesTag && matchesSearch;
    });
  }, [recipes, search, activeTag]);

  const groceryList = useMemo(() => {
    const items = [];
    for (const day of DAYS) {
      const recipeId = mealPlan[day];
      const recipe = recipes.find((r) => r.id === recipeId);
      if (recipe) {
        for (const ing of recipe.ingredients) {
          if (!items.includes(ing)) items.push(ing);
        }
      }
    }
    return items;
  }, [recipes, mealPlan]);

  const handleSearchOnline = async (e) => {
    e.preventDefault();
    const q = onlineQuery.trim();
    if (!q) return;
    setOnlineLoading(true);
    setOnlineStatus('');
    try {
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      const meals = data.meals || [];
      if (meals.length === 0) {
        setOnlineStatus(`No online recipes found for "${q}".`);
        setOnlineLoading(false);
        return;
      }

      const imported = meals.slice(0, 6).map((m) => {
        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
          const ing = m[`strIngredient${i}`]?.trim();
          const meas = m[`strMeasure${i}`]?.trim();
          if (ing) ingredients.push(meas ? `${meas} ${ing}` : ing);
        }
        const steps = (m.strInstructions || '')
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);

        return {
          id: `mealdb-${m.idMeal}`,
          name: m.strMeal,
          tag: m.strCategory || 'Online',
          time: '25 min',
          ingredients: ingredients.length ? ingredients : ['See instructions'],
          steps: steps.length ? steps : ['Follow standard preparation.'],
        };
      });

      setOnlineResults(imported);
      setOnlineStatus(`Found ${imported.length} recipes for "${q}". Pick the ones you want:`);
      setOnlineQuery('');
    } catch {
      setOnlineStatus('Could not reach TheMealDB. Please try again.');
    } finally {
      setOnlineLoading(false);
    }
  };

  const handleAddRecipe = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const ingredientsList = newIngredients
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const stepsList = newSteps
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = {
      id: `r-${Date.now()}`,
      name: newName.trim(),
      tag: newTag,
      time: newTime.trim() || '15 min',
      ingredients: ingredientsList.length > 0 ? ingredientsList : ['1 main ingredient'],
      steps: stepsList.length > 0 ? stepsList : ['Prepare and serve.'],
    };

    setRecipes((prev) => [created, ...prev]);
    setNewName('');
    setNewTag('Quick');
    setNewTime('15 min');
    setNewIngredients('');
    setNewSteps('');
    setShowAddModal(false);
  };

  const assignToDay = (recipeId) => {
    setMealPlan((prev) => ({ ...prev, [selectedDay]: recipeId }));
  };

  const removeFromDay = (day) => {
    setMealPlan((prev) => {
      const next = { ...prev };
      delete next[day];
      return next;
    });
  };

  const toggleGroceryItem = (item) => {
    setCheckedItems((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #03 &bull; API &amp; Data
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Recipe &amp; Meal Planner
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Pick a day, add recipes you like, and your grocery list builds itself.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="rounded-xl bg-[#facc15] px-4 py-2 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047]"
            >
              + Add Recipe
            </button>
            <button
              type="button"
              onClick={() => {
                setMealPlan({});
                setCheckedItems({});
              }}
              className="rounded-xl border border-gray-800 bg-[#111827]/70 px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
            >
              Clear Week
            </button>
          </div>
        </div>

        {/* Weekly Meal Plan Strip */}
        <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#facc15]">
              1. Pick a Day &amp; Plan Meals
            </h2>
            <span className="text-xs text-gray-400">
              Selected: <strong className="text-white">{selectedDay}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {DAYS.map((day) => {
              const recipe = recipes.find((r) => r.id === mealPlan[day]);
              const isSelected = selectedDay === day;
              return (
                <div
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedDay(day)}
                  className={`cursor-pointer rounded-xl border p-3 transition-all ${
                    isSelected
                      ? 'border-[#facc15] bg-[#facc15]/10'
                      : 'border-gray-800 bg-[#0a0a0f]/70 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#facc15]">{day}</span>
                    {recipe && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromDay(day);
                        }}
                        className="text-xs text-gray-500 hover:text-rose-400"
                        aria-label={`Remove meal for ${day}`}
                      >
                        &times;
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 truncate text-xs font-medium text-gray-200">
                    {recipe ? recipe.name : 'Empty'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Online Recipe Search (TheMealDB) */}
        <div className="space-y-4 rounded-2xl border border-gray-800 bg-[#111827]/60 p-4">
          <form
            onSubmit={handleSearchOnline}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={onlineQuery}
              onChange={(e) => setOnlineQuery(e.target.value)}
              placeholder="Find real recipes online (e.g. Chicken, Pasta, Curry)..."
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
                const alreadySaved = recipes.some((r) => r.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-gray-800 bg-[#0a0a0f]/80 p-3.5"
                  >
                    <div>
                      <span className="text-[11px] font-semibold text-[#facc15]">
                        {item.tag}
                      </span>
                      <h3 className="mt-0.5 text-sm font-bold text-white">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-xs text-gray-400">
                        {item.ingredients.length} ingredients
                      </p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setViewingRecipe(item)}
                        className="flex-1 rounded-lg border border-gray-700 py-1.5 text-xs font-semibold text-gray-200 hover:border-[#facc15]"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        disabled={alreadySaved}
                        onClick={() =>
                          setRecipes((prev) => [item, ...prev])
                        }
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

        {/* Main Content: Recipes + Grocery List */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Recipes */}
          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {['All', 'Quick', 'Healthy', 'Comfort'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActiveTag(tag)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      activeTag === tag
                        ? 'bg-[#facc15] text-[#0a0a0f]'
                        : 'border border-gray-800 bg-[#111827] text-gray-300 hover:text-white'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search recipes or ingredients..."
                className="rounded-xl border border-gray-800 bg-[#111827] px-3.5 py-2 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredRecipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className="flex flex-col justify-between rounded-2xl border border-gray-800 bg-[#111827]/70 p-5"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-[#facc15]/10 px-2.5 py-0.5 text-xs font-semibold text-[#facc15]">
                        {recipe.tag}
                      </span>
                      <span className="text-xs text-gray-400">{recipe.time}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white">{recipe.name}</h3>
                    <p className="mt-1 text-xs text-gray-400">
                      {recipe.ingredients.length} ingredients
                    </p>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingRecipe(recipe)}
                      className="flex-1 rounded-xl border border-gray-700 bg-[#0a0a0f] py-2 text-xs font-semibold text-gray-200 hover:border-[#facc15]/50 hover:text-white"
                    >
                      View Steps
                    </button>
                    <button
                      type="button"
                      onClick={() => assignToDay(recipe.id)}
                      className="flex-1 rounded-xl bg-[#facc15] py-2 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047]"
                    >
                      Add to {selectedDay}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Grocery List */}
          <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-6 lg:col-span-4">
            <h2 className="mb-1 text-lg font-bold text-white">Grocery List</h2>
            <p className="mb-4 text-xs text-gray-400">
              Auto-built from your weekly plan. Tap items to check them off.
            </p>

            {groceryList.length === 0 ? (
              <p className="py-10 text-center text-sm text-gray-500">
                Add a recipe to any day to build your list.
              </p>
            ) : (
              <ul className="space-y-2">
                {groceryList.map((item) => {
                  const done = !!checkedItems[item];
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => toggleGroceryItem(item)}
                        className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
                          done
                            ? 'border-gray-800/50 bg-[#0a0a0f]/40 text-gray-500 line-through'
                            : 'border-gray-800 bg-[#0a0a0f]/80 text-gray-200 hover:border-[#facc15]/40'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                            done
                              ? 'border-[#facc15] bg-[#facc15] text-[#0a0a0f]'
                              : 'border-gray-600'
                          }`}
                        >
                          {done ? '✓' : ''}
                        </span>
                        <span>{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Add Recipe Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddRecipe}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-gray-800 bg-[#111827] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Add New Recipe</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg px-2.5 py-1 text-sm text-gray-400 hover:bg-gray-800 hover:text-white"
              >
                Close
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-400">
                Recipe Name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Banana Pancakes"
                className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-400">
                  Tag
                </label>
                <select
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
                >
                  <option value="Quick">Quick</option>
                  <option value="Healthy">Healthy</option>
                  <option value="Comfort">Comfort</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-400">
                  Cook Time
                </label>
                <input
                  type="text"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  placeholder="e.g. 15 min"
                  className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-400">
                Ingredients (one per line)
              </label>
              <textarea
                rows={3}
                value={newIngredients}
                onChange={(e) => setNewIngredients(e.target.value)}
                placeholder={'1 Banana\n2 Eggs\n1/2 cup Oats'}
                className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-400">
                Simple Steps (one per line)
              </label>
              <textarea
                rows={3}
                value={newSteps}
                onChange={(e) => setNewSteps(e.target.value)}
                placeholder={'Mash banana and mix with eggs and oats.\nCook in a pan for 2 minutes each side.'}
                className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3.5 py-2 text-sm text-white placeholder-gray-500 focus:border-[#facc15] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#facc15] py-2.5 text-sm font-bold text-[#0a0a0f] hover:bg-[#fde047]"
            >
              Save Recipe
            </button>
          </form>
        </div>
      )}

      {/* Simple Recipe Modal */}
      {viewingRecipe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setViewingRecipe(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-gray-800 bg-[#111827] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#facc15]">
                  {viewingRecipe.tag} &bull; {viewingRecipe.time}
                </span>
                <h2 className="mt-1 text-2xl font-bold text-white">
                  {viewingRecipe.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewingRecipe(null)}
                className="rounded-lg px-2.5 py-1 text-sm text-gray-400 hover:bg-gray-800 hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                  Ingredients
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-gray-300">
                  {viewingRecipe.ingredients.map((ing) => (
                    <li key={ing}>{ing}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                  Simple Steps
                </h3>
                <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-300">
                  {viewingRecipe.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
