export type CuisineType =
  | 'Indian'
  | 'Kerala'
  | 'Italian'
  | 'Asian'
  | 'Mediterranean'
  | 'Middle Eastern'
  | 'Mexican';

export type MealCategory =
  | 'Breakfast'
  | 'Lunch'
  | 'Dinner'
  | 'Snacks'
  | 'Desserts';

export type DietaryPreference =
  | 'Healthy'
  | 'Vegetarian'
  | 'Vegan'
  | 'Gluten-Free'
  | 'Dairy-Free'
  | 'High-Protein';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Elevated';

export interface Ingredient {
  id: string;
  name: string;
  canonicalName: string;
  quantity: number | null;
  unit: string;
  notes?: string;
  pantryStaple?: boolean;
}

export interface CookingStep {
  stepNumber: number;
  title: string;
  instruction: string;
  durationMinutes?: number;
  tip?: string;
}

export interface NutritionSummary {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
  fiber?: string;
}

export interface Recipe {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  cuisine: CuisineType;
  category: MealCategory;
  dietaryTags: DietaryPreference[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  totalTimeMinutes: number;
  servings: number;
  difficulty: DifficultyLevel;
  rating: number;
  reviewCount: number;
  trending?: boolean;
  featured?: boolean;
  chefNote?: string;
  ingredients: Ingredient[];
  steps: CookingStep[];
  nutrition: NutritionSummary;
}

export interface CookbookCollection {
  id: string;
  name: string;
  recipeIds: string[];
  createdAt: string;
}

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type MealSlot = 'Breakfast' | 'Lunch' | 'Dinner';

export type WeeklyMealPlan = Record<DayOfWeek, Partial<Record<MealSlot, string>>>;

export interface IngredientMatchResult {
  recipe: Recipe;
  matchPercentage: number;
  matchedIngredients: string[];
  missingIngredients: string[];
  selectedMatchedCount: number;
  totalSelectedCount: number;
}
