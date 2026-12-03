import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  Filter,
  Plus,
  RotateCcw,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { RecipeCard } from '../components/recipe/RecipeCard';
import { COMMON_INGREDIENT_GROUPS, RECIPES } from '../data';
import { matchRecipesByIngredients, normalizeIngredientName } from '../utils/recipeHelpers';
import './IngredientMatcherPage.css';

type MatchFilterMode = 'any' | 'all' | 'few-missing';

export function IngredientMatcherPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialFromUrl = useMemo(() => {
    const raw = searchParams.get('items');
    if (!raw) return ['Eggs', 'Tomato', 'Onion'];
    return raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }, [searchParams]);

  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(initialFromUrl);
  const [appliedIngredients, setAppliedIngredients] = useState<string[]>(initialFromUrl);
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState('');
  const [filterMode, setFilterMode] = useState<MatchFilterMode>('any');
  const [hasSearched, setHasSearched] = useState(true);

  const addIngredientsFromInput = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setInputError('Please enter at least one ingredient name (e.g. Eggs, Tomato, Rice).');
      return;
    }

    const parts = trimmed
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);

    const validParts: string[] = [];
    for (const part of parts) {
      if (!/[a-zA-Z]{2,}/.test(part)) {
        setInputError(`"${part}" does not look like a valid ingredient name.`);
        return;
      }
      validParts.push(part);
    }

    setSelectedIngredients((prev) => {
      const existingNormalized = new Set(prev.map(normalizeIngredientName));
      const next = [...prev];
      for (const candidate of validParts) {
        const norm = normalizeIngredientName(candidate);
        if (norm && !existingNormalized.has(norm)) {
          existingNormalized.add(norm);
          const formatted = candidate.charAt(0).toUpperCase() + candidate.slice(1);
          next.push(formatted);
        }
      }
      return next;
    });

    setInputValue('');
    setInputError('');
  };

  const handleManualSubmit = (event: FormEvent) => {
    event.preventDefault();
    addIngredientsFromInput(inputValue);
  };

  const toggleCategoryIngredient = (ingredient: string) => {
    const targetNorm = normalizeIngredientName(ingredient);
    setInputError('');
    setSelectedIngredients((prev) => {
      const exists = prev.some((item) => normalizeIngredientName(item) === targetNorm);
      if (exists) {
        return prev.filter((item) => normalizeIngredientName(item) !== targetNorm);
      }
      return [...prev, ingredient];
    });
  };

  const removeIngredient = (ingredient: string) => {
    const targetNorm = normalizeIngredientName(ingredient);
    setSelectedIngredients((prev) =>
      prev.filter((item) => normalizeIngredientName(item) !== targetNorm)
    );
  };

  const handleFindRecipes = () => {
    if (selectedIngredients.length === 0) {
      setInputError('Select or add at least one ingredient before finding recipes.');
      setAppliedIngredients([]);
      setHasSearched(false);
      return;
    }

    setInputError('');
    setAppliedIngredients(selectedIngredients);
    setHasSearched(true);
    setSearchParams({ items: selectedIngredients.join(',') }, { replace: true });
  };

  const handleClearAll = () => {
    setSelectedIngredients([]);
    setAppliedIngredients([]);
    setInputValue('');
    setInputError('');
    setHasSearched(false);
    setSearchParams({}, { replace: true });
  };

  const matchResults = useMemo(() => {
    if (!hasSearched || appliedIngredients.length === 0) return [];
    return matchRecipesByIngredients(RECIPES, appliedIngredients, filterMode);
  }, [hasSearched, appliedIngredients, filterMode]);

  const unappliedChanges =
    selectedIngredients.join('|').toLowerCase() !== appliedIngredients.join('|').toLowerCase();

  return (
    <div className="matcher-page container animate-fade-in">
      <header className="matcher-header">
        <span className="eyebrow">
          <Sparkles size={15} aria-hidden="true" />
          Signature Feature
        </span>
        <h1 className="matcher-header__title">Ingredient Matcher</h1>
        <p className="section-subtitle">
          Add ingredients already in your pantry or fridge—we’ll compare them against every recipe,
          calculate real match percentages, and highlight what you already have vs. what’s missing.
        </p>
      </header>

      <div className="matcher-workspace">
        {/* Left/Top Pantry Builder */}
        <section className="matcher-builder editorial-card" aria-label="Pantry ingredient selector">
          <form className="matcher-input-form" onSubmit={handleManualSubmit} noValidate>
            <label htmlFor="ingredient-manual-input" className="matcher-section-label">
              Add Ingredients Manually
            </label>
            <div className="matcher-input-row">
              <input
                id="ingredient-manual-input"
                type="text"
                value={inputValue}
                onChange={(event) => {
                  setInputValue(event.target.value);
                  if (inputError) setInputError('');
                }}
                placeholder="Type ingredients (e.g. Eggs, Tomato, Spinach)..."
                className="input-field"
                aria-invalid={Boolean(inputError)}
                aria-describedby={inputError ? 'ingredient-input-error' : undefined}
              />
              <button type="submit" className="btn btn-outline">
                <Plus size={16} aria-hidden="true" />
                Add
              </button>
            </div>
            {inputError && (
              <p id="ingredient-input-error" className="matcher-error" role="alert">
                {inputError}
              </p>
            )}
          </form>

          {/* Selected Chips */}
          <div className="matcher-selected-box">
            <div className="matcher-selected-box__head">
              <span className="matcher-section-label">
                Selected Ingredients ({selectedIngredients.length})
              </span>
              {selectedIngredients.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleClearAll}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  Clear All
                </button>
              )}
            </div>

            {selectedIngredients.length > 0 ? (
              <ul className="matcher-chips-list" aria-label="Selected ingredients">
                {selectedIngredients.map((item) => (
                  <li key={item}>
                    <span className="selected-chip">
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => removeIngredient(item)}
                        aria-label={`Remove ${item}`}
                        className="selected-chip__remove"
                      >
                        <X size={13} aria-hidden="true" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="matcher-empty-chips">
                No ingredients selected yet. Type above or tap common pantry items below.
              </p>
            )}

            <div className="matcher-find-row">
              <button
                type="button"
                className="btn btn-primary matcher-find-btn"
                onClick={handleFindRecipes}
              >
                <Sparkles size={16} aria-hidden="true" />
                Find Recipes
              </button>
              {unappliedChanges && selectedIngredients.length > 0 && (
                <span className="matcher-pending-hint">
                  Pantry updated — click &ldquo;Find Recipes&rdquo; to refresh rankings.
                </span>
              )}
            </div>
          </div>

          {/* Categorized Common Ingredients */}
          <div className="matcher-categories">
            <h2 className="matcher-section-label">Pick From Common Ingredients</h2>
            <div className="matcher-groups">
              {COMMON_INGREDIENT_GROUPS.map((group) => (
                <div key={group.category} className="matcher-group">
                  <h3 className="matcher-group__title">{group.category}</h3>
                  <div className="matcher-group__items">
                    {group.items.map((item) => {
                      const norm = normalizeIngredientName(item);
                      const isSelected = selectedIngredients.some(
                        (sel) => normalizeIngredientName(sel) === norm
                      );
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleCategoryIngredient(item)}
                          aria-pressed={isSelected}
                          className={`pantry-pick-btn ${
                            isSelected ? 'pantry-pick-btn--selected' : ''
                          }`}
                        >
                          {isSelected && <Check size={13} aria-hidden="true" />}
                          <span>{item}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Results Section */}
        <section className="matcher-results-section" aria-label="Matched recipes">
          <div className="matcher-results-bar">
            <div>
              <h2 className="matcher-results-title">
                {hasSearched && appliedIngredients.length > 0
                  ? `${matchResults.length} Matching Recipe${matchResults.length === 1 ? '' : 's'}`
                  : 'Ready to Match Your Pantry'}
              </h2>
              {hasSearched && appliedIngredients.length > 0 && (
                <p className="matcher-results-sub">
                  Ranked by ingredient match using: {appliedIngredients.join(', ')}
                </p>
              )}
            </div>

            <div className="matcher-mode-pills" role="group" aria-label="Match precision filter">
              <span className="matcher-mode-label">
                <Filter size={14} aria-hidden="true" />
                Show:
              </span>
              <button
                type="button"
                onClick={() => setFilterMode('any')}
                className={`filter-pill ${filterMode === 'any' ? 'filter-pill--active' : ''}`}
              >
                All Matches
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`filter-pill ${filterMode === 'all' ? 'filter-pill--active' : ''}`}
              >
                Uses All Selected
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('few-missing')}
                className={`filter-pill ${
                  filterMode === 'few-missing' ? 'filter-pill--active' : ''
                }`}
              >
                Few Missing Items (≤ 4)
              </button>
            </div>
          </div>

          {!hasSearched || appliedIngredients.length === 0 ? (
            <EmptyState
              icon={Utensils}
              title="Add ingredients to start matching"
              description="Choose ingredients from the pantry categories or type your own, then click Find Recipes to see ranked dishes."
            />
          ) : matchResults.length > 0 ? (
            <div className="recipe-grid">
              {matchResults.map((result) => (
                <RecipeCard
                  key={result.recipe.id}
                  recipe={result.recipe}
                  matchPercentage={result.matchPercentage}
                  matchedIngredients={result.matchedIngredients}
                  missingIngredients={result.missingIngredients}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Sparkles}
              title="No recipes matched that strict combination"
              description={
                filterMode === 'all'
                  ? 'No single recipe uses every selected ingredient together. Switch to "All Matches" to see recipes ranked by highest overlap.'
                  : 'Try adding a couple more everyday ingredients like onion, tomato, rice, or eggs.'
              }
              action={
                filterMode !== 'any' ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setFilterMode('any')}
                  >
                    Show All Ranked Matches
                  </button>
                ) : undefined
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}
