import { Link } from 'react-router-dom';
import { Clock3, Heart, Sparkles, Star } from 'lucide-react';
import { useFlavora } from '../../context/flavora-context';
import type { Recipe } from '../../types';
import { formatDuration } from '../../utils/recipeHelpers';
import { RecipeImage } from '../common/RecipeImage';
import './RecipeCard.css';

interface RecipeCardProps {
  recipe: Recipe;
  matchPercentage?: number;
  matchedIngredients?: string[];
  missingIngredients?: string[];
}

export function RecipeCard({
  recipe,
  matchPercentage,
  matchedIngredients,
  missingIngredients,
}: RecipeCardProps) {
  const { isFavorite, toggleFavorite } = useFlavora();
  const saved = isFavorite(recipe.id);

  return (
    <article className="recipe-card editorial-card">
      <div className="recipe-card__media">
        <Link to={`/recipes/${recipe.slug}`} className="recipe-card__image-link">
          <RecipeImage src={recipe.image} alt={recipe.imageAlt} cuisine={recipe.cuisine} />
        </Link>

        <div className="recipe-card__top-badges">
          <span className="recipe-card__cuisine-pill">{recipe.cuisine}</span>
          {typeof matchPercentage === 'number' && (
            <span className="recipe-card__match-pill">
              <Sparkles size={12} aria-hidden="true" />
              {matchPercentage}% match
            </span>
          )}
        </div>

        <button
          type="button"
          className={`recipe-card__fav-btn ${saved ? 'recipe-card__fav-btn--saved' : ''}`}
          onClick={() => toggleFavorite(recipe.id)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${recipe.name} from My Cookbook` : `Save ${recipe.name} to My Cookbook`}
          title={saved ? 'Remove from My Cookbook' : 'Save to My Cookbook'}
        >
          <Heart size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="recipe-card__body">
        <div className="recipe-card__meta-top">
          <span className="recipe-card__category">{recipe.category}</span>
          <span className="recipe-card__rating" aria-label={`Rated ${recipe.rating} out of 5`}>
            <Star size={13} aria-hidden="true" />
            <span>{recipe.rating.toFixed(1)}</span>
          </span>
        </div>

        <h3 className="recipe-card__title">
          <Link to={`/recipes/${recipe.slug}`}>{recipe.name}</Link>
        </h3>

        <p className="recipe-card__subtitle">{recipe.subtitle}</p>

        {matchedIngredients && matchedIngredients.length > 0 && (
          <div className="recipe-card__match-details">
            <p className="recipe-card__match-row recipe-card__match-row--have">
              <strong>You have ({matchedIngredients.length}):</strong>{' '}
              {matchedIngredients.slice(0, 3).join(', ')}
              {matchedIngredients.length > 3 ? ` +${matchedIngredients.length - 3}` : ''}
            </p>
            {missingIngredients && missingIngredients.length > 0 ? (
              <p className="recipe-card__match-row recipe-card__match-row--missing">
                <strong>Need ({missingIngredients.length}):</strong>{' '}
                {missingIngredients.slice(0, 3).join(', ')}
                {missingIngredients.length > 3 ? ` +${missingIngredients.length - 3}` : ''}
              </p>
            ) : (
              <p className="recipe-card__match-row recipe-card__match-row--complete">
                Ready to cook — all ingredients on hand!
              </p>
            )}
          </div>
        )}

        <div className="recipe-card__footer">
          <span className="recipe-card__stat">
            <Clock3 size={14} aria-hidden="true" />
            {formatDuration(recipe.totalTimeMinutes)}
          </span>
          <span className="recipe-card__dot" aria-hidden="true">
            •
          </span>
          <span className="recipe-card__stat">{recipe.difficulty}</span>
          <Link to={`/recipes/${recipe.slug}`} className="recipe-card__view-link">
            View Recipe
          </Link>
        </div>
      </div>
    </article>
  );
}
