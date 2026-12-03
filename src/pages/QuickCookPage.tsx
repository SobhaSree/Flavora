import { useMemo, useState } from 'react';
import { Clock3, Flame, Timer } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { RecipeCard } from '../components/recipe/RecipeCard';
import { RECIPES } from '../data';
import type { DifficultyLevel } from '../types';
import './QuickCookPage.css';

const TIME_BRACKETS = [
  { label: 'Under 10 minutes', maxMinutes: 10, note: 'Lightning-fast snacks & broths' },
  { label: 'Under 15 minutes', maxMinutes: 15, note: 'Rapid breakfasts & skillet favorites' },
  { label: 'Under 20 minutes', maxMinutes: 20, note: 'Crisp stir-fries, roasts & salads' },
  { label: 'Under 30 minutes', maxMinutes: 30, note: 'Complete weeknight curries & pastas' },
];

export function QuickCookPage() {
  const [selectedLimit, setSelectedLimit] = useState<number>(20);
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'All'>('All');

  const matchingRecipes = useMemo(() => {
    return RECIPES.filter((recipe) => {
      if (recipe.totalTimeMinutes > selectedLimit) return false;
      if (difficultyFilter !== 'All' && recipe.difficulty !== difficultyFilter) return false;
      return true;
    }).sort((a, b) => a.totalTimeMinutes - b.totalTimeMinutes);
  }, [selectedLimit, difficultyFilter]);

  const activeBracket = TIME_BRACKETS.find((b) => b.maxMinutes === selectedLimit);

  return (
    <div className="quick-cook-page container animate-fade-in">
      <header className="quick-cook-header">
        <span className="eyebrow">
          <Timer size={15} aria-hidden="true" />
          Fast &amp; Flavorful
        </span>
        <h1 className="quick-cook-header__title">Quick Cook</h1>
        <p className="section-subtitle">
          Short on time? Pick your window below to uncover deeply satisfying dishes with exact
          preparation times and difficulty levels.
        </p>
      </header>

      {/* Time Bracket Cards */}
      <section className="quick-brackets" aria-label="Cooking time filters">
        {TIME_BRACKETS.map((bracket) => {
          const count = RECIPES.filter((r) => r.totalTimeMinutes <= bracket.maxMinutes).length;
          const active = selectedLimit === bracket.maxMinutes;
          return (
            <button
              key={bracket.maxMinutes}
              type="button"
              onClick={() => setSelectedLimit(bracket.maxMinutes)}
              aria-pressed={active}
              className={`quick-bracket-card editorial-card ${
                active ? 'quick-bracket-card--active' : ''
              }`}
            >
              <div className="quick-bracket-card__top">
                <Clock3 size={18} aria-hidden="true" />
                <span className="quick-bracket-card__count">{count} recipes</span>
              </div>
              <strong className="quick-bracket-card__label">{bracket.label}</strong>
              <span className="quick-bracket-card__note">{bracket.note}</span>
            </button>
          );
        })}
      </section>

      {/* Difficulty & Prep Summary Bar */}
      <section className="quick-toolbar">
        <div className="quick-toolbar__summary">
          <Flame size={17} aria-hidden="true" />
          <span>
            <strong>{matchingRecipes.length}</strong> recipe
            {matchingRecipes.length === 1 ? '' : 's'} ready in{' '}
            <strong>{activeBracket?.label.toLowerCase()}</strong>
          </span>
        </div>

        <div className="quick-toolbar__difficulty" role="group" aria-label="Filter by difficulty">
          {(['All', 'Easy', 'Medium'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficultyFilter(level)}
              className={`filter-pill ${difficultyFilter === level ? 'filter-pill--active' : ''}`}
            >
              {level === 'All' ? 'All Difficulties' : level}
            </button>
          ))}
        </div>
      </section>

      {/* Matching Recipes with Prep Breakdown */}
      {matchingRecipes.length > 0 ? (
        <section className="quick-results">
          <div className="recipe-grid">
            {matchingRecipes.map((recipe) => (
              <div key={recipe.id} className="quick-card-wrap">
                <div className="quick-prep-strip">
                  <span>Prep: {recipe.prepTimeMinutes}m</span>
                  <span>Cook: {recipe.cookTimeMinutes}m</span>
                  <span>Total: {recipe.totalTimeMinutes}m</span>
                  <span className="quick-prep-strip__diff">{recipe.difficulty}</span>
                </div>
                <RecipeCard recipe={recipe} />
              </div>
            ))}
          </div>
        </section>
      ) : (
        <EmptyState
          icon={Clock3}
          title="No recipes in this combination"
          description="Try widening the cooking window or resetting the difficulty filter."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSelectedLimit(30);
                setDifficultyFilter('All');
              }}
            >
              Show Under 30 Minutes
            </button>
          }
        />
      )}
    </div>
  );
}
