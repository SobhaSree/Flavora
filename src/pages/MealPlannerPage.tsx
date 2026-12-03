import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  CalendarDays,
  Clock3,
  Plus,
  Search,
  ShoppingBasket,
  Trash2,
  X,
} from 'lucide-react';
import { RecipeImage } from '../components/common/RecipeImage';
import { useFlavora } from '../context/flavora-context';
import { getRecipeById, MEAL_CATEGORIES, RECIPES } from '../data';
import type { DayOfWeek, MealCategory, MealSlot } from '../types';
import './MealPlannerPage.css';

const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const MEAL_SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Dinner'];

export function MealPlannerPage() {
  const { mealPlan, assignMeal, removeMeal, clearMealPlan, favoriteIds } = useFlavora();

  const [pickerTarget, setPickerTarget] = useState<{ day: DayOfWeek; slot: MealSlot } | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerCategory, setPickerCategory] = useState<MealCategory | 'All' | 'Saved'>('All');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!pickerTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPickerTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pickerTarget]);

  const plannedMealsCount = useMemo(
    () =>
      DAYS_OF_WEEK.reduce((acc, day) => {
        const slots = mealPlan[day] ?? {};
        return acc + MEAL_SLOTS.filter((slot) => Boolean(slots[slot])).length;
      }, 0),
    [mealPlan]
  );

  // Compile weekly grocery summary from all assigned meals
  const grocerySummary = useMemo(() => {
    const ingredientMap = new Map<string, { name: string; count: number }>();

    for (const day of DAYS_OF_WEEK) {
      for (const slot of MEAL_SLOTS) {
        const recipeId = mealPlan[day]?.[slot];
        if (!recipeId) continue;
        const recipe = getRecipeById(recipeId);
        if (!recipe) continue;

        for (const ing of recipe.ingredients) {
          const key = (ing.canonicalName || ing.name).toLowerCase();
          const existing = ingredientMap.get(key);
          if (existing) {
            existing.count += 1;
          } else {
            ingredientMap.set(key, { name: ing.name, count: 1 });
          }
        }
      }
    }

    return Array.from(ingredientMap.values()).sort((a, b) => b.count - a.count);
  }, [mealPlan]);

  const pickerRecipes = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return RECIPES.filter((recipe) => {
      if (pickerCategory === 'Saved' && !favoriteIds.includes(recipe.id)) {
        return false;
      }
      if (
        pickerCategory !== 'All' &&
        pickerCategory !== 'Saved' &&
        recipe.category !== pickerCategory
      ) {
        return false;
      }
      if (
        q &&
        !recipe.name.toLowerCase().includes(q) &&
        !recipe.cuisine.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [pickerQuery, pickerCategory, favoriteIds]);

  const openPicker = (day: DayOfWeek, slot: MealSlot) => {
    setPickerTarget({ day, slot });
    setPickerQuery('');
    setPickerCategory(slot);
  };

  const handleSelectRecipe = (recipeId: string) => {
    if (!pickerTarget) return;
    assignMeal(pickerTarget.day, pickerTarget.slot, recipeId);
    setPickerTarget(null);
  };

  return (
    <div className="planner-page container animate-fade-in">
      <header className="planner-header">
        <div>
          <span className="eyebrow">
            <CalendarDays size={15} aria-hidden="true" />
            Monday to Sunday
          </span>
          <h1 className="planner-header__title">Weekly Meal Planner</h1>
          <p className="section-subtitle">
            Build your weekly menu across breakfast, lunch, and dinner. Every change saves
            automatically in your browser.
          </p>
        </div>

        <div className="planner-header__actions">
          <div className="planner-count-pill">
            <strong>{plannedMealsCount}</strong> / 21 slots planned
          </div>

          {plannedMealsCount > 0 &&
            (confirmClear ? (
              <div className="planner-confirm-clear">
                <span>Clear all meals?</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    clearMealPlan();
                    setConfirmClear(false);
                  }}
                >
                  Yes, Clear
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 size={14} aria-hidden="true" />
                Clear Week
              </button>
            ))}
        </div>
      </header>

      {/* 7-Day Planner Grid */}
      <section className="planner-days-grid" aria-label="Weekly meal schedule">
        {DAYS_OF_WEEK.map((day) => (
          <article key={day} className="planner-day-card editorial-card">
            <h2 className="planner-day-card__title">{day}</h2>

            <div className="planner-slots">
              {MEAL_SLOTS.map((slot) => {
                const assignedId = mealPlan[day]?.[slot];
                const recipe = assignedId ? getRecipeById(assignedId) : undefined;

                return (
                  <div key={slot} className="planner-slot">
                    <span className="planner-slot__label">{slot}</span>

                    {recipe ? (
                      <div className="planner-filled">
                        <Link to={`/recipes/${recipe.slug}`} className="planner-filled__main">
                          <div className="planner-filled__thumb">
                            <RecipeImage
                              src={recipe.image}
                              alt={recipe.imageAlt}
                              cuisine={recipe.cuisine}
                            />
                          </div>
                          <div className="planner-filled__info">
                            <strong className="planner-filled__name">{recipe.name}</strong>
                            <span className="planner-filled__meta">
                              <Clock3 size={12} aria-hidden="true" /> {recipe.totalTimeMinutes} min •{' '}
                              {recipe.cuisine}
                            </span>
                          </div>
                        </Link>

                        <div className="planner-filled__actions">
                          <button
                            type="button"
                            className="planner-slot-icon-btn"
                            onClick={() => openPicker(day, slot)}
                            aria-label={`Change ${day} ${slot} recipe`}
                            title="Change recipe"
                          >
                            <ArrowLeftRight size={14} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="planner-slot-icon-btn planner-slot-icon-btn--remove"
                            onClick={() => removeMeal(day, slot)}
                            aria-label={`Remove ${recipe.name} from ${day} ${slot}`}
                            title="Remove recipe"
                          >
                            <X size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="planner-empty-slot"
                        onClick={() => openPicker(day, slot)}
                      >
                        <Plus size={15} aria-hidden="true" />
                        <span>Add {slot}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </section>

      {/* Auto-compiled Grocery List */}
      <section className="planner-grocery editorial-card" aria-label="Weekly grocery summary">
        <div className="planner-grocery__head">
          <div className="planner-grocery__title-wrap">
            <ShoppingBasket size={20} aria-hidden="true" />
            <div>
              <h2>Weekly Ingredient Overview</h2>
              <p>Automatically gathered from your planned recipes ({grocerySummary.length} items)</p>
            </div>
          </div>
        </div>

        {grocerySummary.length > 0 ? (
          <ul className="planner-grocery__list">
            {grocerySummary.map((item) => (
              <li key={item.name} className="planner-grocery__item">
                <span>{item.name}</span>
                {item.count > 1 && <span className="pill pill-sage">×{item.count} meals</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="planner-grocery__empty">
            Add recipes to any day above to automatically build your weekly ingredient overview.
          </p>
        )}
      </section>

      {/* Recipe Picker Modal */}
      {pickerTarget && (
        <div
          className="planner-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="planner-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setPickerTarget(null);
            }
          }}
        >
          <div className="planner-modal">
            <div className="planner-modal__header">
              <div>
                <span className="eyebrow">
                  {pickerTarget.day} • {pickerTarget.slot}
                </span>
                <h2 id="planner-modal-title">Choose a Recipe</h2>
              </div>
              <button
                type="button"
                className="navbar__icon-btn"
                onClick={() => setPickerTarget(null)}
                aria-label="Close recipe picker"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="planner-modal__filters">
              <div className="discover-search">
                <Search size={16} className="discover-search__icon" aria-hidden="true" />
                <input
                  type="search"
                  value={pickerQuery}
                  onChange={(event) => setPickerQuery(event.target.value)}
                  placeholder="Search recipes by name or cuisine..."
                  className="discover-search__input"
                  autoFocus
                />
              </div>

              <div className="discover-pill-row">
                <button
                  type="button"
                  className={`filter-pill ${pickerCategory === 'All' ? 'filter-pill--active' : ''}`}
                  onClick={() => setPickerCategory('All')}
                >
                  All
                </button>
                <button
                  type="button"
                  className={`filter-pill ${
                    pickerCategory === 'Saved' ? 'filter-pill--active' : ''
                  }`}
                  onClick={() => setPickerCategory('Saved')}
                >
                  My Cookbook ({favoriteIds.length})
                </button>
                {MEAL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-pill ${
                      pickerCategory === cat ? 'filter-pill--active' : ''
                    }`}
                    onClick={() => setPickerCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="planner-modal__list">
              {pickerRecipes.length > 0 ? (
                pickerRecipes.map((recipe) => (
                  <button
                    key={recipe.id}
                    type="button"
                    className="planner-picker-row"
                    onClick={() => handleSelectRecipe(recipe.id)}
                  >
                    <div className="planner-picker-row__thumb">
                      <RecipeImage
                        src={recipe.image}
                        alt={recipe.imageAlt}
                        cuisine={recipe.cuisine}
                      />
                    </div>
                    <div className="planner-picker-row__info">
                      <strong>{recipe.name}</strong>
                      <span>
                        {recipe.cuisine} • {recipe.category} • {recipe.totalTimeMinutes} min
                      </span>
                    </div>
                    <span className="pill pill-terracotta">Select</span>
                  </button>
                ))
              ) : (
                <p className="planner-modal__empty">
                  No recipes match your current filter. Try &ldquo;All&rdquo; or clear search.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
