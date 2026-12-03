import { GLOBAL_RECIPES } from './recipesGlobal';
import { INDIAN_KERALA_RECIPES } from './recipesIndianKerala';
import type { CuisineType, DietaryPreference, MealCategory, Recipe } from '../types';

export const RECIPES: Recipe[] = [...INDIAN_KERALA_RECIPES, ...GLOBAL_RECIPES];

export const HERO_FOOD_IMAGE =
  'https://www.themealdb.com/images/media/meals/1548772327.jpg';

export const CUISINES: CuisineType[] = [
  'Indian',
  'Kerala',
  'Italian',
  'Asian',
  'Mediterranean',
  'Middle Eastern',
  'Mexican',
];

export const MEAL_CATEGORIES: MealCategory[] = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Desserts',
];

export const DIETARY_PREFERENCES: DietaryPreference[] = [
  'Healthy',
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Dairy-Free',
  'High-Protein',
];

export function getRecipeById(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}

export function getRecipeBySlug(slug: string): Recipe | undefined {
  return RECIPES.find((r) => r.slug === slug);
}

export function getRelatedRecipes(recipe: Recipe, limit = 3): Recipe[] {
  return RECIPES.filter(
    (item) =>
      item.id !== recipe.id &&
      (item.cuisine === recipe.cuisine || item.category === recipe.category)
  ).slice(0, limit);
}
