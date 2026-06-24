export interface Recipe {
  id: string;
  title: string;
  description: string;
  image: string;
  prepTime: number; // minutes
  cookTime: number; // minutes
  servings: number;
  difficulty: "easy" | "medium" | "hard";
  cuisine: string;
  ingredients: Ingredient[];
  instructions: string[];
  tags: string[];
  favorite: boolean;
  createdAt: string;

  // NEW: ratings & nutrition
  rating?: number; // 0-5
  nutrition?: NutritionInfo;
  author?: string;
  sourceUrl?: string;
}

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  notes?: string;
}

export interface NutritionInfo {
  calories: number;
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber?: number;
}

export interface MealPlanEntry {
  id: string;
  recipeId: string;
  date: string; // ISO date string
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  notes: string;
  guests?: number;
}

export interface GroceryItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  checked: boolean;
  recipeId?: string;
  category: string;
  price?: number;
  store?: string;
}

export interface Review {
  id: string;
  recipeId: string;
  rating: number; // 1-5
  comment: string;
  author: string;
  date: string;
}

export interface CookingSession {
  id: string;
  recipeId: string;
  currentStep: number;
  startedAt: string;
  timerSeconds?: number;
  timerActive?: boolean;
}

export interface PantryItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  expiryDate?: string;
  category: string;
}

export interface ShoppingListShare {
  id: string;
  name: string;
  items: GroceryItem[];
  createdAt: string;
  url: string;
}
