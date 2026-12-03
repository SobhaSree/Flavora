import { createContext, useContext } from 'react';
import type { CookbookCollection, DayOfWeek, MealSlot, WeeklyMealPlan } from '../types';

export interface FlavoraContextValue {
  favoriteIds: string[];
  isFavorite: (recipeId: string) => boolean;
  toggleFavorite: (recipeId: string) => void;
  collections: CookbookCollection[];
  createCollection: (name: string) => { ok: boolean; error?: string };
  deleteCollection: (collectionId: string) => void;
  toggleRecipeInCollection: (collectionId: string, recipeId: string) => void;
  mealPlan: WeeklyMealPlan;
  assignMeal: (day: DayOfWeek, slot: MealSlot, recipeId: string) => void;
  removeMeal: (day: DayOfWeek, slot: MealSlot) => void;
  clearMealPlan: () => void;
  checkedIngredients: Record<string, string[]>;
  toggleIngredientCheck: (recipeId: string, ingredientId: string) => void;
  clearCheckedIngredients: (recipeId: string) => void;
}

export const FlavoraContext = createContext<FlavoraContextValue | null>(null);

export function useFlavora(): FlavoraContextValue {
  const ctx = useContext(FlavoraContext);
  if (!ctx) {
    throw new Error('useFlavora must be used inside a FlavoraProvider');
  }
  return ctx;
}
