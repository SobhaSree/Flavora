import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  ChefHat,
  Clock3,
  Flame,
  Heart,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Star,
  Timer,
  Users,
  X,
} from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { RecipeImage } from '../components/common/RecipeImage';
import { RecipeCard } from '../components/recipe/RecipeCard';
import { useFlavora } from '../context/flavora-context';
import { getRecipeBySlug, getRelatedRecipes } from '../data';
import type { DayOfWeek, MealSlot, Recipe } from '../types';
import { formatDuration, scaleIngredientDisplay } from '../utils/recipeHelpers';
import './RecipeDetailsPage.css';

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

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function RecipeDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const recipe = slug ? getRecipeBySlug(slug) : undefined;

  if (!recipe) {
    return (
      <div className="container" style={{ paddingBlock: '4rem' }}>
        <EmptyState
          icon={ChefHat}
          title="Recipe not found"
          description="We couldn't find the recipe you requested. Browse our full archive to discover another dish."
          action={
            <Link to="/discover" className="btn btn-primary">
              Browse Discover Recipes
            </Link>
          }
        />
      </div>
    );
  }

  return <RecipeDetailsContent key={recipe.id} recipe={recipe} />;
}

function RecipeDetailsContent({ recipe }: { recipe: Recipe }) {
  const {
    isFavorite,
    toggleFavorite,
    checkedIngredients,
    toggleIngredientCheck,
    clearCheckedIngredients,
    assignMeal,
  } = useFlavora();

  const [servings, setServings] = useState<number>(recipe.servings);
  const [cookingMode, setCookingMode] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  // Step timer state
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);

  // Add to Meal Plan inline control
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [planDay, setPlanDay] = useState<DayOfWeek>('Monday');
  const [planSlot, setPlanSlot] = useState<MealSlot>('Dinner');
  const [planSuccessMsg, setPlanSuccessMsg] = useState('');

  // Countdown tick
  useEffect(() => {
    if (!timerRunning || timerSecondsLeft === null || timerSecondsLeft <= 0) {
      return;
    }

    const id = window.setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev === null || prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [timerRunning, timerSecondsLeft]);

  const saved = isFavorite(recipe.id);
  const checkedForRecipe = checkedIngredients[recipe.id] ?? [];
  const relatedRecipes = getRelatedRecipes(recipe, 3);
  const currentStep = recipe.steps[activeStepIndex] ?? recipe.steps[0];
  const progressPercent = Math.round(((activeStepIndex + 1) / recipe.steps.length) * 100);

  const handleStepChange = (nextIndex: number) => {
    const clamped = Math.max(0, Math.min(recipe.steps.length - 1, nextIndex));
    setActiveStepIndex(clamped);
    setTimerRunning(false);
    setTimerSecondsLeft(null);
  };

  const handleStartStepTimer = (minutes: number) => {
    setTimerSecondsLeft(minutes * 60);
    setTimerRunning(true);
  };

  const handleAssignToMealPlan = () => {
    assignMeal(planDay, planSlot, recipe.id);
    setPlanSuccessMsg(`Added to ${planDay} (${planSlot})`);
    setPlannerOpen(false);
  };

  return (
    <article className="recipe-detail container animate-fade-in">
      <nav className="recipe-detail__breadcrumb" aria-label="Breadcrumb">
        <Link to="/discover" className="recipe-detail__back">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Discover
        </Link>
      </nav>

      {/* Hero Split */}
      <header className="recipe-hero">
        <div className="recipe-hero__media">
          <RecipeImage
            src={recipe.image}
            alt={recipe.imageAlt}
            cuisine={recipe.cuisine}
            priority
          />
        </div>

        <div className="recipe-hero__content">
          <div className="recipe-hero__badges">
            <span className="pill pill-forest">{recipe.cuisine}</span>
            <span className="pill pill-terracotta">{recipe.category}</span>
            {recipe.dietaryTags.map((tag) => (
              <span key={tag} className="pill pill-sage">
                {tag}
              </span>
            ))}
          </div>

          <h1 className="recipe-hero__title">{recipe.name}</h1>
          <p className="recipe-hero__subtitle">{recipe.subtitle}</p>
          <p className="recipe-hero__description">{recipe.description}</p>

          <div className="recipe-hero__metrics">
            <div className="metric-box">
              <Clock3 size={17} aria-hidden="true" />
              <div>
                <span className="metric-box__label">Prep Time</span>
                <strong className="metric-box__val">{formatDuration(recipe.prepTimeMinutes)}</strong>
              </div>
            </div>
            <div className="metric-box">
              <Flame size={17} aria-hidden="true" />
              <div>
                <span className="metric-box__label">Cook Time</span>
                <strong className="metric-box__val">{formatDuration(recipe.cookTimeMinutes)}</strong>
              </div>
            </div>
            <div className="metric-box">
              <ChefHat size={17} aria-hidden="true" />
              <div>
                <span className="metric-box__label">Difficulty</span>
                <strong className="metric-box__val">{recipe.difficulty}</strong>
              </div>
            </div>
            <div className="metric-box">
              <Star size={17} aria-hidden="true" />
              <div>
                <span className="metric-box__label">Rating</span>
                <strong className="metric-box__val">
                  {recipe.rating.toFixed(1)} ({recipe.reviewCount})
                </strong>
              </div>
            </div>
          </div>

          <div className="recipe-hero__actions">
            <button
              type="button"
              onClick={() => toggleFavorite(recipe.id)}
              aria-pressed={saved}
              className={`btn ${saved ? 'btn-primary' : 'btn-outline'}`}
            >
              <Heart size={16} aria-hidden="true" style={saved ? { fill: 'currentColor' } : undefined} />
              {saved ? 'Saved in My Cookbook' : 'Save to My Cookbook'}
            </button>

            <button
              type="button"
              onClick={() => {
                setCookingMode((prev) => !prev);
                setActiveStepIndex(0);
              }}
              className="btn btn-secondary"
            >
              <Play size={16} aria-hidden="true" />
              {cookingMode ? 'Exit Cooking Mode' : 'Start Cooking Mode'}
            </button>

            <button
              type="button"
              onClick={() => setPlannerOpen((prev) => !prev)}
              className="btn btn-outline"
              aria-expanded={plannerOpen}
            >
              <CalendarPlus size={16} aria-hidden="true" />
              Add to Meal Plan
            </button>
          </div>

          {planSuccessMsg && (
            <p className="recipe-plan-confirm" role="status">
              <Check size={15} aria-hidden="true" />
              {planSuccessMsg} —{' '}
              <Link to="/meal-planner" className="recipe-plan-confirm__link">
                View Weekly Planner
              </Link>
            </p>
          )}

          {plannerOpen && (
            <div className="recipe-planner-popover editorial-card">
              <div className="recipe-planner-popover__row">
                <label className="recipe-planner-field">
                  <span>Day</span>
                  <select
                    className="select-field"
                    value={planDay}
                    onChange={(event) => setPlanDay(event.target.value as DayOfWeek)}
                  >
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="recipe-planner-field">
                  <span>Meal Slot</span>
                  <select
                    className="select-field"
                    value={planSlot}
                    onChange={(event) => setPlanSlot(event.target.value as MealSlot)}
                  >
                    {MEAL_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleAssignToMealPlan}
                >
                  Save Slot
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setPlannerOpen(false)}
                  aria-label="Close meal plan selector"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Interactive Cooking Mode Panel */}
      {cookingMode && (
        <section className="cooking-mode editorial-card" aria-label="Guided cooking mode">
          <div className="cooking-mode__top">
            <div>
              <span className="eyebrow">Guided Cooking Mode</span>
              <h2 className="cooking-mode__heading">
                Step {currentStep.stepNumber} of {recipe.steps.length}: {currentStep.title}
              </h2>
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setCookingMode(false)}
            >
              <X size={16} aria-hidden="true" />
              Close Mode
            </button>
          </div>

          <div
            className="cooking-mode__progress-track"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Cooking progress"
          >
            <div className="cooking-mode__progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>

          <div className="cooking-mode__body">
            <div className="cooking-mode__step-panel">
              <p className="cooking-mode__instruction">{currentStep.instruction}</p>

              {currentStep.tip && (
                <p className="cooking-mode__tip">
                  <strong>Chef’s Tip:</strong> {currentStep.tip}
                </p>
              )}

              {currentStep.durationMinutes && (
                <div className="cooking-timer">
                  <div className="cooking-timer__info">
                    <Timer size={18} aria-hidden="true" />
                    <span>
                      Suggested step timer: <strong>{currentStep.durationMinutes} min</strong>
                    </span>
                  </div>

                  <div className="cooking-timer__controls">
                    {timerSecondsLeft === null ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleStartStepTimer(currentStep.durationMinutes!)}
                      >
                        <Play size={14} aria-hidden="true" />
                        Start {currentStep.durationMinutes}m Timer
                      </button>
                    ) : (
                      <>
                        <span
                          className={`cooking-timer__clock ${
                            timerSecondsLeft === 0 ? 'cooking-timer__clock--done' : ''
                          }`}
                          aria-live="polite"
                        >
                          {timerSecondsLeft === 0 ? 'Time’s up!' : formatCountdown(timerSecondsLeft)}
                        </span>
                        {timerSecondsLeft > 0 && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setTimerRunning((prev) => !prev)}
                          >
                            {timerRunning ? <Pause size={14} /> : <Play size={14} />}
                            {timerRunning ? 'Pause' : 'Resume'}
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setTimerRunning(false);
                            setTimerSecondsLeft(null);
                          }}
                        >
                          <RotateCcw size={14} aria-hidden="true" />
                          Reset
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="cooking-mode__nav">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => handleStepChange(activeStepIndex - 1)}
                  disabled={activeStepIndex === 0}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Previous Step
                </button>

                <span className="cooking-mode__counter">
                  {activeStepIndex + 1} / {recipe.steps.length}
                </span>

                {activeStepIndex < recipe.steps.length - 1 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleStepChange(activeStepIndex + 1)}
                  >
                    Next Step
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setCookingMode(false)}
                  >
                    <Check size={16} aria-hidden="true" />
                    Finish Cooking
                  </button>
                )}
              </div>
            </div>

            <aside className="cooking-mode__checklist" aria-label="Cooking mode ingredient checklist">
              <h3>Ingredients ({servings} servings)</h3>
              <ul className="ingredient-checklist">
                {recipe.ingredients.map((ing) => {
                  const checked = checkedForRecipe.includes(ing.id);
                  return (
                    <li key={ing.id}>
                      <label className={`ingredient-check ${checked ? 'ingredient-check--done' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleIngredientCheck(recipe.id, ing.id)}
                        />
                        <span>{scaleIngredientDisplay(ing, recipe.servings, servings)}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </aside>
          </div>
        </section>
      )}

      {/* Main Two-Column Content: Ingredients + Instructions & Nutrition */}
      <div className="recipe-body-grid">
        {/* Left: Ingredients + Servings Scaler + Nutrition */}
        <aside className="recipe-sidebar">
          <section className="recipe-panel editorial-card" aria-label="Ingredients">
            <div className="recipe-panel__head">
              <h2>Ingredients</h2>
              {checkedForRecipe.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => clearCheckedIngredients(recipe.id)}
                >
                  Reset
                </button>
              )}
            </div>

            <div className="servings-control">
              <span className="servings-control__label">
                <Users size={16} aria-hidden="true" />
                Servings
              </span>
              <div className="servings-control__stepper">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  disabled={servings <= 1}
                  aria-label="Decrease servings"
                >
                  <Minus size={14} aria-hidden="true" />
                </button>
                <strong className="servings-control__value" aria-live="polite">
                  {servings}
                </strong>
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setServings((s) => Math.min(16, s + 1))}
                  disabled={servings >= 16}
                  aria-label="Increase servings"
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
            </div>

            <ul className="ingredient-checklist">
              {recipe.ingredients.map((ing) => {
                const checked = checkedForRecipe.includes(ing.id);
                return (
                  <li key={ing.id}>
                    <label className={`ingredient-check ${checked ? 'ingredient-check--done' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleIngredientCheck(recipe.id, ing.id)}
                      />
                      <span>{scaleIngredientDisplay(ing, recipe.servings, servings)}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="recipe-panel editorial-card" aria-label="Nutrition information">
            <div className="recipe-panel__head">
              <h2>Nutrition</h2>
              <span className="recipe-panel__sub">Per serving</span>
            </div>

            <dl className="nutrition-grid">
              <div className="nutrition-item">
                <dt>Calories</dt>
                <dd>{recipe.nutrition.calories} kcal</dd>
              </div>
              <div className="nutrition-item">
                <dt>Protein</dt>
                <dd>{recipe.nutrition.protein}</dd>
              </div>
              <div className="nutrition-item">
                <dt>Carbs</dt>
                <dd>{recipe.nutrition.carbs}</dd>
              </div>
              <div className="nutrition-item">
                <dt>Fat</dt>
                <dd>{recipe.nutrition.fat}</dd>
              </div>
            </dl>
          </section>
        </aside>

        {/* Right: Step-by-step Instructions & Chef Note */}
        <section className="recipe-steps-panel" aria-label="Cooking instructions">
          <div className="recipe-steps-header">
            <h2>Step-by-Step Instructions</h2>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setActiveStepIndex(0);
                setCookingMode(true);
              }}
            >
              <Play size={14} aria-hidden="true" />
              Focus Mode
            </button>
          </div>

          <ol className="steps-list">
            {recipe.steps.map((step, idx) => (
              <li key={step.stepNumber} className="step-card editorial-card">
                <div className="step-card__num" aria-hidden="true">
                  {step.stepNumber}
                </div>
                <div className="step-card__content">
                  <div className="step-card__top">
                    <h3 className="step-card__title">{step.title}</h3>
                    {step.durationMinutes && (
                      <button
                        type="button"
                        className="pill pill-sage step-card__timer-btn"
                        onClick={() => {
                          setCookingMode(true);
                          setActiveStepIndex(idx);
                          handleStartStepTimer(step.durationMinutes!);
                        }}
                      >
                        <Timer size={12} aria-hidden="true" />
                        {step.durationMinutes} min timer
                      </button>
                    )}
                  </div>
                  <p className="step-card__text">{step.instruction}</p>
                  {step.tip && (
                    <p className="step-card__tip">
                      <strong>Tip:</strong> {step.tip}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {recipe.chefNote && (
            <aside className="chef-note-box">
              <span className="eyebrow">From the Test Kitchen</span>
              <p>{recipe.chefNote}</p>
            </aside>
          )}
        </section>
      </div>

      {/* Related Recipes */}
      {relatedRecipes.length > 0 && (
        <section className="related-section" aria-label="Related recipes">
          <h2 className="section-title">You Might Also Enjoy</h2>
          <div className="recipe-grid">
            {relatedRecipes.map((rel) => (
              <RecipeCard key={rel.id} recipe={rel} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
