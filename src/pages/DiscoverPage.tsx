import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { RecipeCard } from '../components/recipe/RecipeCard';
import { CUISINES, DIETARY_PREFERENCES, MEAL_CATEGORIES, RECIPES } from '../data';
import type { CuisineType, DietaryPreference, DifficultyLevel, MealCategory } from '../types';
import { filterAndSortRecipes, type RecipeFilterCriteria } from '../utils/recipeHelpers';
import './DiscoverPage.css';

const TIME_OPTIONS = [
  { label: 'Any time', value: '' },
  { label: 'Under 15 min', value: '15' },
  { label: 'Under 25 min', value: '25' },
  { label: 'Under 35 min', value: '35' },
  { label: 'Under 45 min', value: '45' },
];

const DIFFICULTIES: Array<DifficultyLevel | 'All'> = ['All', 'Easy', 'Medium', 'Elevated'];

export function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const query = searchParams.get('q') ?? '';
  const cuisine = (searchParams.get('cuisine') as CuisineType | 'All') || 'All';
  const category = (searchParams.get('category') as MealCategory | 'Healthy' | 'All') || 'All';
  const dietary = (searchParams.get('diet') as DietaryPreference | 'All') || 'All';
  const difficulty = (searchParams.get('difficulty') as DifficultyLevel | 'All') || 'All';
  const maxTimeStr = searchParams.get('time') ?? '';
  const sortBy = (searchParams.get('sort') as RecipeFilterCriteria['sortBy']) || 'featured';

  useEffect(() => {
    if (searchParams.get('focus') === 'search') {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete('focus');
    if (!value || value === 'All' || (key === 'sort' && value === 'featured')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const maxTimeMinutes = maxTimeStr ? Number(maxTimeStr) : null;

  const filteredRecipes = useMemo(
    () =>
      filterAndSortRecipes(RECIPES, {
        query,
        cuisine,
        category,
        dietary,
        difficulty,
        maxTimeMinutes: Number.isFinite(maxTimeMinutes) ? maxTimeMinutes : null,
        sortBy,
      }),
    [query, cuisine, category, dietary, difficulty, maxTimeMinutes, sortBy]
  );

  const hasActiveFilters =
    Boolean(query.trim()) ||
    cuisine !== 'All' ||
    category !== 'All' ||
    dietary !== 'All' ||
    difficulty !== 'All' ||
    Boolean(maxTimeStr) ||
    sortBy !== 'featured';

  return (
    <div className="discover-page container animate-fade-in">
      <header className="discover-header">
        <span className="eyebrow">
          <Compass size={15} aria-hidden="true" />
          Recipe Archive
        </span>
        <h1 className="discover-header__title">Discover Recipes</h1>
        <p className="section-subtitle">
          Search by recipe name or ingredient, and refine by cuisine, meal type, cooking time,
          difficulty, and dietary preferences.
        </p>
      </header>

      {/* Filter Toolbar */}
      <section className="discover-controls editorial-card" aria-label="Search and filter controls">
        <div className="discover-controls__top">
          <div className="discover-search">
            <Search size={18} className="discover-search__icon" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) => updateParam('q', event.target.value)}
              placeholder="Search by recipe name or ingredient (e.g. Paneer, Pasta, Eggs, Coconut)..."
              aria-label="Search by recipe name or ingredient"
              className="discover-search__input"
            />
          </div>

          <div className="discover-sort">
            <label htmlFor="discover-sort-select" className="discover-label">
              Sort by
            </label>
            <select
              id="discover-sort-select"
              className="select-field"
              value={sortBy}
              onChange={(event) => updateParam('sort', event.target.value)}
            >
              <option value="featured">Featured &amp; Trending</option>
              <option value="name-asc">Name (A–Z)</option>
              <option value="time-asc">Cooking Time (Fastest)</option>
              <option value="rating-desc">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="discover-pill-row" role="group" aria-label="Meal category filter">
          <button
            type="button"
            className={`filter-pill ${category === 'All' ? 'filter-pill--active' : ''}`}
            onClick={() => updateParam('category', 'All')}
          >
            All Meals
          </button>
          {MEAL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${category === cat ? 'filter-pill--active' : ''}`}
              onClick={() => updateParam('category', cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Select Filters Grid */}
        <div className="discover-filters-grid">
          <div className="discover-filter-item">
            <label htmlFor="filter-cuisine" className="discover-label">
              Cuisine
            </label>
            <select
              id="filter-cuisine"
              className="select-field"
              value={cuisine}
              onChange={(event) => updateParam('cuisine', event.target.value)}
            >
              <option value="All">All Cuisines</option>
              {CUISINES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="discover-filter-item">
            <label htmlFor="filter-time" className="discover-label">
              Preparation &amp; Cook Time
            </label>
            <select
              id="filter-time"
              className="select-field"
              value={maxTimeStr}
              onChange={(event) => updateParam('time', event.target.value)}
            >
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="discover-filter-item">
            <label htmlFor="filter-difficulty" className="discover-label">
              Difficulty
            </label>
            <select
              id="filter-difficulty"
              className="select-field"
              value={difficulty}
              onChange={(event) => updateParam('difficulty', event.target.value)}
            >
              {DIFFICULTIES.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === 'All' ? 'All Levels' : lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="discover-filter-item">
            <label htmlFor="filter-dietary" className="discover-label">
              Dietary Preference
            </label>
            <select
              id="filter-dietary"
              className="select-field"
              value={dietary}
              onChange={(event) => updateParam('diet', event.target.value)}
            >
              <option value="All">All Preferences</option>
              {DIETARY_PREFERENCES.map((pref) => (
                <option key={pref} value={pref}>
                  {pref}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="discover-status-bar">
          <span className="discover-count">
            <SlidersHorizontal size={15} aria-hidden="true" />
            Showing <strong>{filteredRecipes.length}</strong> of {RECIPES.length} recipes
          </span>

          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearAllFilters}>
              <RotateCcw size={14} aria-hidden="true" />
              Clear All Filters
            </button>
          )}
        </div>
      </section>

      {/* Results Grid or Empty State */}
      {filteredRecipes.length > 0 ? (
        <section className="discover-results" aria-label="Recipe results">
          <div className="recipe-grid">
            {filteredRecipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </section>
      ) : (
        <section className="discover-results">
          <EmptyState
            icon={Search}
            title="No matching recipes found"
            description="Try broadening your search term or clearing one or more active filters to explore our full kitchen archive."
            action={
              <button type="button" className="btn btn-primary" onClick={clearAllFilters}>
                <RotateCcw size={15} aria-hidden="true" />
                Reset All Filters
              </button>
            }
          />
        </section>
      )}
    </div>
  );
}
