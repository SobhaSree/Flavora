import { INGREDIENT_SYNONYMS } from '../data/ingredientsCatalog';
import type {
  CuisineType,
  DietaryPreference,
  DifficultyLevel,
  Ingredient,
  IngredientMatchResult,
  MealCategory,
  Recipe,
} from '../types';

export function normalizeIngredientName(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';
  if (INGREDIENT_SYNONYMS[cleaned]) {
    return INGREDIENT_SYNONYMS[cleaned];
  }
  return cleaned;
}

const UNICODE_FRACTIONS: Array<[number, string]> = [
  [0.25, '¼'],
  [0.33, '⅓'],
  [0.5, '½'],
  [0.67, '⅔'],
  [0.75, '¾'],
];

export function formatQuantity(quantity: number | null): string {
  if (quantity === null || Number.isNaN(quantity)) return '';
  if (quantity <= 0) return '';

  const whole = Math.floor(quantity);
  const remainder = quantity - whole;

  if (remainder < 0.08) {
    return String(whole);
  }
  if (remainder > 0.92) {
    return String(whole + 1);
  }

  for (const [val, symbol] of UNICODE_FRACTIONS) {
    if (Math.abs(remainder - val) < 0.08) {
      return whole > 0 ? `${whole} ${symbol}` : symbol;
    }
  }

  const rounded = Math.round(quantity * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function scaleIngredientDisplay(
  ingredient: Ingredient,
  baseServings: number,
  targetServings: number
): string {
  if (ingredient.quantity === null) {
    return ingredient.unit ? `${ingredient.unit} ${ingredient.name}` : ingredient.name;
  }

  const ratio = baseServings > 0 ? targetServings / baseServings : 1;
  const scaled = ingredient.quantity * ratio;
  const qtyText = formatQuantity(scaled);
  const parts = [qtyText, ingredient.unit, ingredient.name].filter(Boolean);
  return parts.join(' ');
}

export function matchRecipesByIngredients(
  recipes: Recipe[],
  selectedIngredients: string[],
  mode: 'all' | 'few-missing' | 'any' = 'any'
): IngredientMatchResult[] {
  const normalizedSelected = Array.from(
    new Set(selectedIngredients.map(normalizeIngredientName).filter(Boolean))
  );

  if (normalizedSelected.length === 0) {
    return [];
  }

  const results: IngredientMatchResult[] = [];

  for (const recipe of recipes) {
    const recipeTokens = recipe.ingredients.map((ing) => ({
      displayName: ing.name,
      canonical: normalizeIngredientName(ing.canonicalName || ing.name),
      pantryStaple: Boolean(ing.pantryStaple),
    }));

    const matchedIngredients: string[] = [];
    const missingIngredients: string[] = [];
    const matchedUserIngredients = new Set<string>();

    for (const ing of recipeTokens) {
      const isMatched = normalizedSelected.some(
        (sel) =>
          ing.canonical === sel ||
          ing.canonical.includes(sel) ||
          sel.includes(ing.canonical)
      );

      if (isMatched) {
        matchedIngredients.push(ing.displayName);
        for (const sel of normalizedSelected) {
          if (
            ing.canonical === sel ||
            ing.canonical.includes(sel) ||
            sel.includes(ing.canonical)
          ) {
            matchedUserIngredients.add(sel);
          }
        }
      } else {
        missingIngredients.push(ing.displayName);
      }
    }

    if (matchedIngredients.length === 0) {
      continue;
    }

    // Weighted percentage: combines how much of the recipe you already have
    // with how many of your selected ingredients the recipe uses
    const recipeCoverage = matchedIngredients.length / recipeTokens.length;
    const selectionUsage = matchedUserIngredients.size / normalizedSelected.length;
    const matchPercentage = Math.round((recipeCoverage * 0.65 + selectionUsage * 0.35) * 100);

    if (mode === 'all' && matchedUserIngredients.size < normalizedSelected.length) {
      continue;
    }

    if (mode === 'few-missing' && missingIngredients.length > 4) {
      continue;
    }

    results.push({
      recipe,
      matchPercentage: Math.min(100, Math.max(1, matchPercentage)),
      matchedIngredients,
      missingIngredients,
      selectedMatchedCount: matchedUserIngredients.size,
      totalSelectedCount: normalizedSelected.length,
    });
  }

  return results.sort((a, b) => {
    if (b.selectedMatchedCount !== a.selectedMatchedCount) {
      return b.selectedMatchedCount - a.selectedMatchedCount;
    }
    if (b.matchPercentage !== a.matchPercentage) {
      return b.matchPercentage - a.matchPercentage;
    }
    return a.missingIngredients.length - b.missingIngredients.length;
  });
}

export interface RecipeFilterCriteria {
  query?: string;
  cuisine?: CuisineType | 'All';
  category?: MealCategory | 'Healthy' | 'All';
  maxTimeMinutes?: number | null;
  difficulty?: DifficultyLevel | 'All';
  dietary?: DietaryPreference | 'All';
  sortBy?: 'featured' | 'name-asc' | 'time-asc' | 'rating-desc';
}

export function filterAndSortRecipes(
  recipes: Recipe[],
  criteria: RecipeFilterCriteria
): Recipe[] {
  const q = (criteria.query ?? '').trim().toLowerCase();

  const filtered = recipes.filter((recipe) => {
    if (q) {
      const inName = recipe.name.toLowerCase().includes(q);
      const inSubtitle = recipe.subtitle.toLowerCase().includes(q);
      const inCuisine = recipe.cuisine.toLowerCase().includes(q);
      const inIngredients = recipe.ingredients.some(
        (ing) =>
          ing.name.toLowerCase().includes(q) ||
          ing.canonicalName.toLowerCase().includes(q)
      );
      if (!inName && !inSubtitle && !inCuisine && !inIngredients) {
        return false;
      }
    }

    if (criteria.cuisine && criteria.cuisine !== 'All' && recipe.cuisine !== criteria.cuisine) {
      return false;
    }

    if (criteria.category && criteria.category !== 'All') {
      if (criteria.category === 'Healthy') {
        if (!recipe.dietaryTags.includes('Healthy')) {
          return false;
        }
      } else if (recipe.category !== criteria.category) {
        return false;
      }
    }

    if (
      criteria.maxTimeMinutes !== null &&
      criteria.maxTimeMinutes !== undefined &&
      recipe.totalTimeMinutes > criteria.maxTimeMinutes
    ) {
      return false;
    }

    if (
      criteria.difficulty &&
      criteria.difficulty !== 'All' &&
      recipe.difficulty !== criteria.difficulty
    ) {
      return false;
    }

    if (
      criteria.dietary &&
      criteria.dietary !== 'All' &&
      !recipe.dietaryTags.includes(criteria.dietary)
    ) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (criteria.sortBy) {
    case 'name-asc':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'time-asc':
      sorted.sort((a, b) => a.totalTimeMinutes - b.totalTimeMinutes);
      break;
    case 'rating-desc':
      sorted.sort((a, b) => b.rating - a.rating);
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        if (Boolean(b.trending) !== Boolean(a.trending)) {
          return b.trending ? 1 : -1;
        }
        return b.rating - a.rating;
      });
      break;
  }

  return sorted;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}
