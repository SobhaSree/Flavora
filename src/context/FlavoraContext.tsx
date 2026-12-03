import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { CookbookCollection, DayOfWeek, MealSlot, WeeklyMealPlan } from '../types';
import { readStorage, writeStorage } from '../utils/storage';
import { FlavoraContext } from './flavora-context';

const STORAGE_KEYS = {
  FAVORITES: 'flavora:favorites:v1',
  COLLECTIONS: 'flavora:collections:v1',
  MEAL_PLAN: 'flavora:meal-plan:v1',
  CHECKED_INGREDIENTS: 'flavora:checked-ingredients:v1',
} as const;

const EMPTY_MEAL_PLAN: WeeklyMealPlan = {
  Monday: {},
  Tuesday: {},
  Wednesday: {},
  Thursday: {},
  Friday: {},
  Saturday: {},
  Sunday: {},
};

export function FlavoraProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.FAVORITES, [])
  );

  const [collections, setCollections] = useState<CookbookCollection[]>(() =>
    readStorage<CookbookCollection[]>(STORAGE_KEYS.COLLECTIONS, [
      {
        id: 'col-weeknight',
        name: 'Weeknight Go-Tos',
        recipeIds: [],
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'col-weekend',
        name: 'Weekend Feasts',
        recipeIds: [],
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ])
  );

  const [mealPlan, setMealPlan] = useState<WeeklyMealPlan>(() =>
    readStorage<WeeklyMealPlan>(STORAGE_KEYS.MEAL_PLAN, EMPTY_MEAL_PLAN)
  );

  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, string[]>>(() =>
    readStorage<Record<string, string[]>>(STORAGE_KEYS.CHECKED_INGREDIENTS, {})
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.FAVORITES, favoriteIds);
  }, [favoriteIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.COLLECTIONS, collections);
  }, [collections]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.MEAL_PLAN, mealPlan);
  }, [mealPlan]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CHECKED_INGREDIENTS, checkedIngredients);
  }, [checkedIngredients]);

  const isFavorite = useCallback(
    (recipeId: string) => favoriteIds.includes(recipeId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback((recipeId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(recipeId) ? prev.filter((id) => id !== recipeId) : [...prev, recipeId]
    );
  }, []);

  const createCollection = useCallback(
    (rawName: string): { ok: boolean; error?: string } => {
      const trimmed = rawName.trim();
      if (!trimmed) {
        return { ok: false, error: 'Please enter a collection name.' };
      }
      if (trimmed.length > 40) {
        return { ok: false, error: 'Collection name must be 40 characters or fewer.' };
      }
      const exists = collections.some(
        (col) => col.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (exists) {
        return { ok: false, error: 'A collection with this name already exists.' };
      }

      const newCollection: CookbookCollection = {
        id: `col-${Date.now()}`,
        name: trimmed,
        recipeIds: [],
        createdAt: new Date().toISOString(),
      };
      setCollections((prev) => [...prev, newCollection]);
      return { ok: true };
    },
    [collections]
  );

  const deleteCollection = useCallback((collectionId: string) => {
    setCollections((prev) => prev.filter((col) => col.id !== collectionId));
  }, []);

  const toggleRecipeInCollection = useCallback((collectionId: string, recipeId: string) => {
    setCollections((prev) =>
      prev.map((col) => {
        if (col.id !== collectionId) return col;
        const has = col.recipeIds.includes(recipeId);
        return {
          ...col,
          recipeIds: has
            ? col.recipeIds.filter((id) => id !== recipeId)
            : [...col.recipeIds, recipeId],
        };
      })
    );
  }, []);

  const assignMeal = useCallback((day: DayOfWeek, slot: MealSlot, recipeId: string) => {
    setMealPlan((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [slot]: recipeId,
      },
    }));
  }, []);

  const removeMeal = useCallback((day: DayOfWeek, slot: MealSlot) => {
    setMealPlan((prev) => {
      const updatedDay = { ...prev[day] };
      delete updatedDay[slot];
      return {
        ...prev,
        [day]: updatedDay,
      };
    });
  }, []);

  const clearMealPlan = useCallback(() => {
    setMealPlan(EMPTY_MEAL_PLAN);
  }, []);

  const toggleIngredientCheck = useCallback((recipeId: string, ingredientId: string) => {
    setCheckedIngredients((prev) => {
      const current = prev[recipeId] ?? [];
      const next = current.includes(ingredientId)
        ? current.filter((id) => id !== ingredientId)
        : [...current, ingredientId];
      return {
        ...prev,
        [recipeId]: next,
      };
    });
  }, []);

  const clearCheckedIngredients = useCallback((recipeId: string) => {
    setCheckedIngredients((prev) => {
      const copy = { ...prev };
      delete copy[recipeId];
      return copy;
    });
  }, []);

  return (
    <FlavoraContext.Provider
      value={{
        favoriteIds,
        isFavorite,
        toggleFavorite,
        collections,
        createCollection,
        deleteCollection,
        toggleRecipeInCollection,
        mealPlan,
        assignMeal,
        removeMeal,
        clearMealPlan,
        checkedIngredients,
        toggleIngredientCheck,
        clearCheckedIngredients,
      }}
    >
      {children}
    </FlavoraContext.Provider>
  );
}
