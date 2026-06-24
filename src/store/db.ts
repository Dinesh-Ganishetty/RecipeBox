import type { Recipe, MealPlanEntry, GroceryItem, Review, CookingSession, PantryItem } from "@/types";
import { v4 as uuidv4 } from "uuid";

const STORAGE_KEYS = {
  recipes: "recipe_box_recipes",
  mealPlan: "recipe_box_meal_plan",
  groceryList: "recipe_box_grocery",
  reviews: "recipe_box_reviews",
  sessions: "recipe_box_sessions",
  pantry: "recipe_box_pantry",
  cookCount: "recipe_box_cook_count",
} as const;

function getItems<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setItems<T>(key: string, items: T[]): void {
  localStorage.setItem(key, JSON.stringify(items));
}

const SEED_RECIPES: Recipe[] = [
  {
    id: uuidv4(),
    title: "Classic Spaghetti Carbonara",
    description: "A rich and creamy Italian pasta dish with bacon, eggs, and parmesan cheese.",
    image: "",
    prepTime: 10,
    cookTime: 20,
    servings: 4,
    difficulty: "medium",
    cuisine: "Italian",
    ingredients: [
      { name: "Spaghetti", amount: 400, unit: "g" },
      { name: "Bacon", amount: 200, unit: "g" },
      { name: "Eggs", amount: 4, unit: "whole" },
      { name: "Parmesan Cheese", amount: 100, unit: "g" },
      { name: "Garlic", amount: 3, unit: "cloves" },
      { name: "Black Pepper", amount: 1, unit: "tsp" },
      { name: "Salt", amount: 1, unit: "tsp" },
    ],
    instructions: [
      "Bring a large pot of salted water to a boil and cook spaghetti according to package directions.",
      "While pasta cooks, cut bacon into small strips and fry in a large pan until crispy.",
      "In a bowl, whisk eggs with grated parmesan cheese and black pepper.",
      "Drain pasta, reserving 1 cup of pasta water.",
      "Remove pan from heat, add hot pasta to the bacon and toss.",
      "Quickly pour the egg mixture over the pasta, tossing vigorously. Add pasta water as needed for creaminess.",
      "Serve immediately with extra parmesan on top.",
    ],
    tags: ["pasta", "italian", "quick", "dinner"],
    favorite: true,
    createdAt: new Date().toISOString(),
    rating: 4.7,
    nutrition: { calories: 520, protein: 22, carbs: 60, fat: 21, fiber: 3 },
    author: "Nonna Rossi",
  },
  {
    id: uuidv4(),
    title: "Avocado Toast with Poached Egg",
    description: "A healthy and delicious breakfast with creamy avocado and a perfectly poached egg.",
    image: "",
    prepTime: 5,
    cookTime: 10,
    servings: 2,
    difficulty: "easy",
    cuisine: "American",
    ingredients: [
      { name: "Bread", amount: 2, unit: "slices" },
      { name: "Avocado", amount: 1, unit: "whole" },
      { name: "Eggs", amount: 2, unit: "whole" },
      { name: "Lemon Juice", amount: 1, unit: "tbsp" },
      { name: "Red Pepper Flakes", amount: 0.5, unit: "tsp" },
      { name: "Salt", amount: 0.5, unit: "tsp" },
    ],
    instructions: [
      "Toast the bread slices until golden brown.",
      "Mash the avocado with lemon juice and salt.",
      "Bring a pot of water to a gentle simmer and add a splash of vinegar.",
      "Create a whirlpool and gently drop in the eggs. Poach for 3-4 minutes.",
      "Spread mashed avocado on toast, top with poached egg.",
      "Season with red pepper flakes and salt.",
    ],
    tags: ["breakfast", "healthy", "quick", "vegetarian"],
    favorite: true,
    createdAt: new Date().toISOString(),
    rating: 4.3,
    nutrition: { calories: 310, protein: 10, carbs: 22, fat: 23, fiber: 9 },
    author: "Emma Green",
  },
  {
    id: uuidv4(),
    title: "Thai Green Curry",
    description: "A fragrant and spicy Thai curry with vegetables and coconut milk.",
    image: "",
    prepTime: 15,
    cookTime: 25,
    servings: 4,
    difficulty: "medium",
    cuisine: "Thai",
    ingredients: [
      { name: "Chicken Breast", amount: 500, unit: "g" },
      { name: "Coconut Milk", amount: 400, unit: "ml" },
      { name: "Green Curry Paste", amount: 3, unit: "tbsp" },
      { name: "Bamboo Shoots", amount: 200, unit: "g" },
      { name: "Thai Basil", amount: 0.5, unit: "cup" },
      { name: "Fish Sauce", amount: 2, unit: "tbsp" },
      { name: "Brown Sugar", amount: 1, unit: "tbsp" },
      { name: "Bell Pepper", amount: 1, unit: "whole" },
      { name: "Jasmine Rice", amount: 300, unit: "g" },
    ],
    instructions: [
      "Cook jasmine rice according to package instructions.",
      "Slice chicken breast into thin strips.",
      "Heat a wok or large pan, add a splash of coconut cream (from the top of the can) and curry paste. Fry for 2 minutes.",
      "Add chicken and stir-fry until sealed on all sides.",
      "Pour in the remaining coconut milk, add fish sauce and sugar. Simmer for 15 minutes.",
      "Add sliced bell pepper and bamboo shoots. Cook for 5 more minutes.",
      "Stir in Thai basil leaves and serve over jasmine rice.",
    ],
    tags: ["thai", "curry", "spicy", "dinner", "asian"],
    favorite: false,
    createdAt: new Date().toISOString(),
    rating: 4.9,
    nutrition: { calories: 485, protein: 34, carbs: 41, fat: 22, fiber: 4 },
  },
  {
    id: uuidv4(),
    title: "Chocolate Chip Cookies",
    description: "Classic homemade chocolate chip cookies that are crispy on the outside and chewy on the inside.",
    image: "",
    prepTime: 15,
    cookTime: 12,
    servings: 24,
    difficulty: "easy",
    cuisine: "American",
    ingredients: [
      { name: "Butter", amount: 225, unit: "g" },
      { name: "Brown Sugar", amount: 200, unit: "g" },
      { name: "White Sugar", amount: 100, unit: "g" },
      { name: "Eggs", amount: 2, unit: "whole" },
      { name: "Vanilla Extract", amount: 2, unit: "tsp" },
      { name: "Flour", amount: 350, unit: "g" },
      { name: "Baking Soda", amount: 1, unit: "tsp" },
      { name: "Salt", amount: 0.5, unit: "tsp" },
      { name: "Chocolate Chips", amount: 300, unit: "g" },
    ],
    instructions: [
      "Preheat oven to 180°C (350°F). Line baking sheets with parchment paper.",
      "Cream together softened butter, brown sugar, and white sugar until light and fluffy.",
      "Beat in eggs one at a time, then add vanilla extract.",
      "In a separate bowl, whisk flour, baking soda, and salt.",
      "Gradually add dry ingredients to wet mixture, mixing until just combined.",
      "Fold in chocolate chips.",
      "Drop rounded tablespoons of dough onto baking sheets, spaced apart.",
      "Bake for 10-12 minutes until golden edges. Cool on wire racks.",
    ],
    tags: ["dessert", "baking", "cookies", "sweet"],
    favorite: true,
    createdAt: new Date().toISOString(),
    rating: 5.0,
    nutrition: { calories: 210, protein: 2, carbs: 28, fat: 10, fiber: 1 },
    author: "Grandma Sue",
  },
  {
    id: uuidv4(),
    title: "Mediterranean Grilled Chicken Salad",
    description: "A fresh and vibrant salad with grilled chicken, feta cheese, olives, and a lemon herb dressing.",
    image: "",
    prepTime: 15,
    cookTime: 12,
    servings: 2,
    difficulty: "easy",
    cuisine: "Mediterranean",
    ingredients: [
      { name: "Chicken Breast", amount: 300, unit: "g" },
      { name: "Mixed Salad Greens", amount: 200, unit: "g" },
      { name: "Cherry Tomatoes", amount: 150, unit: "g" },
      { name: "Cucumber", amount: 1, unit: "whole" },
      { name: "Feta Cheese", amount: 100, unit: "g" },
      { name: "Kalamata Olives", amount: 50, unit: "g" },
      { name: "Red Onion", amount: 0.5, unit: "whole" },
      { name: "Lemon", amount: 1, unit: "whole" },
      { name: "Olive Oil", amount: 3, unit: "tbsp" },
      { name: "Dried Oregano", amount: 1, unit: "tsp" },
    ],
    instructions: [
      "Season chicken breasts with salt, pepper, and dried oregano.",
      "Grill chicken on a hot grill or pan for 5-6 minutes per side until cooked through. Let rest.",
      "Chop cucumber, halve cherry tomatoes, thinly slice red onion.",
      "Arrange salad greens on plates, top with vegetables, olives, and crumbled feta.",
      "Slice grilled chicken and place on top of salads.",
      "Whisk olive oil with fresh lemon juice, oregano, salt, and pepper for dressing.",
      "Drizzle dressing over salad and serve.",
    ],
    tags: ["salad", "healthy", "mediterranean", "lunch", "low-carb"],
    favorite: false,
    createdAt: new Date().toISOString(),
    rating: 4.5,
    nutrition: { calories: 390, protein: 38, carbs: 13, fat: 22, fiber: 5 },
  },
  {
    id: uuidv4(),
    title: "Shakshuka",
    description: "Eggs poached in a spicy tomato and red pepper sauce — Middle Eastern comfort breakfast.",
    image: "",
    prepTime: 10,
    cookTime: 20,
    servings: 2,
    difficulty: "easy",
    cuisine: "Middle Eastern",
    ingredients: [
      { name: "Olive Oil", amount: 2, unit: "tbsp" },
      { name: "Red Onion", amount: 1, unit: "whole" },
      { name: "Bell Pepper", amount: 1, unit: "whole" },
      { name: "Garlic", amount: 3, unit: "cloves" },
      { name: "Canned Tomatoes", amount: 400, unit: "g" },
      { name: "Eggs", amount: 4, unit: "whole" },
      { name: "Cumin", amount: 1, unit: "tsp" },
      { name: "Paprika", amount: 1, unit: "tsp" },
      { name: "Feta Cheese", amount: 60, unit: "g" },
    ],
    instructions: [
      "Heat oil in a cast iron skillet over medium heat.",
      "Sauté onion and bell pepper for 5 min until soft.",
      "Add garlic, cumin and paprika, cook 30 seconds.",
      "Stir in canned tomatoes, season, and simmer 10 minutes.",
      "Make 4 wells in the sauce, crack eggs into them.",
      "Cover and simmer 6-8 min until eggs are set.",
      "Top with feta, parsley, and serve with crusty bread.",
    ],
    tags: ["breakfast", "vegetarian", "eggs", "healthy"],
    favorite: false,
    createdAt: new Date(Date.now() - 86400000*3).toISOString(),
    rating: 4.8,
    nutrition: { calories: 345, protein: 16, carbs: 18, fat: 24, fiber: 5 },
    author: "Yotam O.",
  },
];

const GROCERY_CATEGORIES = [
  "Produce",
  "Meat & Seafood",
  "Dairy",
  "Bakery",
  "Pantry",
  "Frozen",
  "Spices & Seasonings",
  "Beverages",
  "Other",
];

// --- Seed ---
export function seedIfEmpty(): void {
  const recipes = getItems<Recipe>(STORAGE_KEYS.recipes);
  if (recipes.length === 0) {
    setItems(STORAGE_KEYS.recipes, SEED_RECIPES);
  }
  const pantry = getItems<PantryItem>(STORAGE_KEYS.pantry);
  if (pantry.length === 0) {
    const seedPantry: PantryItem[] = [
      { id: uuidv4(), name: "Olive Oil", amount: 500, unit: "ml", category: "Pantry", expiryDate: new Date(Date.now()+90*86400000).toISOString().split("T")[0] },
      { id: uuidv4(), name: "Salt", amount: 1, unit: "kg", category: "Pantry" },
      { id: uuidv4(), name: "Eggs", amount: 6, unit: "whole", category: "Dairy", expiryDate: new Date(Date.now()+8*86400000).toISOString().split("T")[0] },
      { id: uuidv4(), name: "Butter", amount: 200, unit: "g", category: "Dairy", expiryDate: new Date(Date.now()+15*86400000).toISOString().split("T")[0] },
    ];
    setItems(STORAGE_KEYS.pantry, seedPantry);
  }
}

// --- Recipes ---
export function getRecipes(): Recipe[] {
  return getItems<Recipe>(STORAGE_KEYS.recipes);
}

export function getRecipeById(id: string): Recipe | undefined {
  return getRecipes().find((r) => r.id === id);
}

export function addRecipe(r: Omit<Recipe, "id" | "createdAt">): Recipe {
  const recipes = getRecipes();
  const newRecipe: Recipe = { ...r, id: uuidv4(), createdAt: new Date().toISOString() };
  recipes.push(newRecipe);
  setItems(STORAGE_KEYS.recipes, recipes);
  return newRecipe;
}

export function updateRecipe(id: string, updates: Partial<Recipe>): Recipe | null {
  const recipes = getRecipes();
  const idx = recipes.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  recipes[idx] = { ...recipes[idx], ...updates };
  setItems(STORAGE_KEYS.recipes, recipes);
  return recipes[idx];
}

export function deleteRecipe(id: string): boolean {
  const recipes = getRecipes().filter((r) => r.id !== id);
  setItems(STORAGE_KEYS.recipes, recipes);
  return true;
}

export function toggleFavorite(id: string): Recipe | null {
  const recipes = getRecipes();
  const idx = recipes.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  recipes[idx] = { ...recipes[idx], favorite: !recipes[idx].favorite };
  setItems(STORAGE_KEYS.recipes, recipes);
  return recipes[idx];
}

export function rateRecipe(id: string, rating: number): Recipe | null {
  return updateRecipe(id, { rating });
}

// --- Meal Plan ---
export function getMealPlan(): MealPlanEntry[] {
  return getItems<MealPlanEntry>(STORAGE_KEYS.mealPlan);
}

export function addMealPlanEntry(entry: Omit<MealPlanEntry, "id">): MealPlanEntry {
  const plan = getMealPlan();
  const newEntry: MealPlanEntry = { ...entry, id: uuidv4() };
  plan.push(newEntry);
  setItems(STORAGE_KEYS.mealPlan, plan);
  return newEntry;
}

export function removeMealPlanEntry(id: string): void {
  const plan = getMealPlan().filter((e) => e.id !== id);
  setItems(STORAGE_KEYS.mealPlan, plan);
}

export function getMealPlanForDate(date: string): MealPlanEntry[] {
  return getMealPlan().filter((e) => e.date === date);
}

export function getMealPlanForWeek(startDate: string): MealPlanEntry[] {
  const start = new Date(startDate);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return getMealPlan().filter((e) => {
    const d = new Date(e.date);
    return d >= start && d < end;
  });
}

// --- Grocery List ---
export function getGroceryList(): GroceryItem[] {
  return getItems<GroceryItem>(STORAGE_KEYS.groceryList);
}

export function addGroceryItem(item: Omit<GroceryItem, "id">): GroceryItem {
  const items = getGroceryList();
  const newItem: GroceryItem = { ...item, id: uuidv4() };
  items.push(newItem);
  setItems(STORAGE_KEYS.groceryList, items);
  return newItem;
}

export function updateGroceryItem(id: string, updates: Partial<GroceryItem>): GroceryItem | null {
  const items = getGroceryList();
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  items[idx] = { ...items[idx], ...updates };
  setItems(STORAGE_KEYS.groceryList, items);
  return items[idx];
}

export function deleteGroceryItem(id: string): void {
  const items = getGroceryList().filter((i) => i.id !== id);
  setItems(STORAGE_KEYS.groceryList, items);
}

export function toggleGroceryItem(id: string): GroceryItem | null {
  const items = getGroceryList();
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  items[idx] = { ...items[idx], checked: !items[idx].checked };
  setItems(STORAGE_KEYS.groceryList, items);
  return items[idx];
}

export function clearCheckedItems(): void {
  const items = getGroceryList().filter((i) => !i.checked);
  setItems(STORAGE_KEYS.groceryList, items);
}

export function generateGroceryFromMealPlan(date: string): void {
  const entries = getMealPlanForDate(date);
  const existing = getGroceryList();
  const existingNames = new Set(existing.map((i) => i.name.toLowerCase()));

  for (const entry of entries) {
    const recipe = getRecipeById(entry.recipeId);
    if (!recipe) continue;
    for (const ing of recipe.ingredients) {
      if (!existingNames.has(ing.name.toLowerCase())) {
        const category = classifyIngredient(ing.name);
        addGroceryItem({
          name: ing.name,
          amount: ing.amount * (entry.guests || 1) / (recipe.servings || 1),
          unit: ing.unit,
          checked: false,
          recipeId: recipe.id,
          category,
        });
      }
    }
  }
}

function classifyIngredient(name: string): string {
  const lower = name.toLowerCase();
  if (["chicken", "beef", "pork", "bacon", "fish", "shrimp", "salmon", "turkey"].some((m) => lower.includes(m)))
    return "Meat & Seafood";
  if (["milk", "cheese", "butter", "egg", "cream", "yogurt", "feta", "parmesan"].some((m) => lower.includes(m)))
    return "Dairy";
  if (["bread", "flour", "pasta", "rice", "noodle", "spaghetti", "bagel", "roll", "tortilla"].some((m) => lower.includes(m)))
    return "Bakery";
  if (["avocado", "tomato", "lettuce", "onion", "garlic", "lemon", "basil", "cucumber", "pepper", "spinach", "herb", "potato", "carrot", "broccoli"].some((m) => lower.includes(m)))
    return "Produce";
  if (["sugar", "salt", "pepper", "oil", "vinegar", "sauce", "coconut", "olive", "chocolate", "vanilla", "baking", "oregano", "cumin", "paprika", "curry", "fish sauce"].some((m) => lower.includes(m)))
    return "Pantry";
  if (["frozen", "ice"].some((m) => lower.includes(m)))
    return "Frozen";
  if (["water", "juice", "soda", "wine", "beer", "coffee", "tea"].some((m) => lower.includes(m)))
    return "Beverages";
  return "Other";
}

// --- Reviews ---
export function getReviews(recipeId?: string): Review[] {
  const all = getItems<Review>(STORAGE_KEYS.reviews);
  return recipeId ? all.filter((r) => r.recipeId === recipeId) : all;
}
export function addReview(review: Omit<Review, "id" | "date">): Review {
  const list = getReviews();
  const nr: Review = { ...review, id: uuidv4(), date: new Date().toISOString() };
  list.push(nr);
  setItems(STORAGE_KEYS.reviews, list);
  // auto-update recipe avg rating
  const relevant = [...list, nr].filter(r => r.recipeId === review.recipeId);
  const avg = relevant.reduce((a, r) => a + r.rating, 0) / relevant.length;
  updateRecipe(review.recipeId, { rating: Math.round(avg*10)/10 });
  return nr;
}

// --- Cooking Sessions ---
export function getCookingSession(recipeId: string): CookingSession | null {
  const list = getItems<CookingSession>(STORAGE_KEYS.sessions);
  return list.find(s => s.recipeId === recipeId) || null;
}
export function startCookingSession(recipeId: string): CookingSession {
  const list = getItems<CookingSession>(STORAGE_KEYS.sessions).filter(s => s.recipeId !== recipeId);
  const s: CookingSession = { id: uuidv4(), recipeId, currentStep: 0, startedAt: new Date().toISOString(), timerSeconds: 0, timerActive: false };
  list.push(s);
  setItems(STORAGE_KEYS.sessions, list);
  return s;
}
export function updateCookingSession(recipeId: string, updates: Partial<CookingSession>): CookingSession | null {
  const list = getItems<CookingSession>(STORAGE_KEYS.sessions);
  const idx = list.findIndex(s => s.recipeId === recipeId);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...updates };
  setItems(STORAGE_KEYS.sessions, list);
  return list[idx];
}
export function endCookingSession(recipeId: string): void {
  // increment cook count
  const counts = getItems<{ recipeId: string; count: number }>(STORAGE_KEYS.cookCount);
  const idx = counts.findIndex(c => c.recipeId === recipeId);
  if (idx === -1) counts.push({ recipeId, count: 1 });
  else counts[idx].count += 1;
  setItems(STORAGE_KEYS.cookCount, counts);

  const list = getItems<CookingSession>(STORAGE_KEYS.sessions).filter(s => s.recipeId !== recipeId);
  setItems(STORAGE_KEYS.sessions, list);
}

// --- Pantry ---
export function getPantry(): PantryItem[] {
  return getItems<PantryItem>(STORAGE_KEYS.pantry);
}
export function addPantryItem(p: Omit<PantryItem, "id">): PantryItem {
  const list = getPantry();
  const np = { ...p, id: uuidv4() };
  list.push(np);
  setItems(STORAGE_KEYS.pantry, list);
  return np;
}
export function updatePantryItem(id: string, updates: Partial<PantryItem>): PantryItem | null {
  const list = getPantry();
  const idx = list.findIndex(p => p.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...updates };
  setItems(STORAGE_KEYS.pantry, list);
  return list[idx];
}
export function deletePantryItem(id: string): void {
  const list = getPantry().filter(p => p.id !== id);
  setItems(STORAGE_KEYS.pantry, list);
}

// helpers
export function getCookCount(recipeId: string): number {
  const counts = getItems<{ recipeId: string; count: number }>(STORAGE_KEYS.cookCount);
  return counts.find(c => c.recipeId === recipeId)?.count || 0;
}
export function getTopCooked(limit = 5): { recipe: Recipe; count: number }[] {
  const counts = getItems<{ recipeId: string; count: number }>(STORAGE_KEYS.cookCount);
  return counts
    .sort((a,b) => b.count - a.count)
    .slice(0, limit)
    .map(c => ({ recipe: getRecipeById(c.recipeId), count: c.count }))
    .filter(x => x.recipe) as { recipe: Recipe; count: number }[];
}
export function canMakeRecipe(recipeId: string): { missing: string[]; haveCount: number } {
  const recipe = getRecipeById(recipeId);
  if (!recipe) return { missing: [], haveCount: 0 };
  const pantry = getPantry().map(p => p.name.toLowerCase());
  const missing = recipe.ingredients.filter(i => !pantry.includes(i.name.toLowerCase())).map(i => i.name);
  return { missing, haveCount: recipe.ingredients.length - missing.length };
}

export { GROCERY_CATEGORIES };
