import { useState, useMemo } from "react";
import { Heart } from "lucide-react";
import { getRecipes, toggleFavorite, deleteRecipe, updateRecipe } from "@/store/db";
import type { Recipe } from "@/types";
import RecipeCard from "@/components/RecipeCard";
import RecipeForm from "@/components/RecipeForm";
import RecipeDetail from "@/components/RecipeDetail";

export default function Favorites() {
  const [recipes, setRecipes] = useState<Recipe[]>(() => getRecipes());
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [viewingRecipe, setViewingRecipe] = useState<Recipe | null>(null);

  const favorites = useMemo(() => recipes.filter((r) => r.favorite), [recipes]);

  const refresh = () => setRecipes(getRecipes());

  const handleToggleFav = (id: string) => {
    toggleFavorite(id);
    refresh();
  };

  const handleEdit = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setShowForm(true);
  };

  const handleSave = (data: Omit<Recipe, "id" | "createdAt">) => {
    if (editingRecipe) {
      updateRecipe(editingRecipe.id, data);
    }
    setRecipes(getRecipes());
    setEditingRecipe(null);
  };

  const handleDelete = (id: string) => {
    deleteRecipe(id);
    refresh();
  };

  const handleView = (recipe: Recipe) => {
    setViewingRecipe(recipe);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Favorite Recipes</h1>
          <p className="mt-1 text-sm text-gray-500">
            {favorites.length} {favorites.length === 1 ? "recipe" : "recipes"} you love
          </p>
        </div>
      </div>

      {favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-orange-200 bg-white p-12">
          <Heart className="mb-3 h-10 w-10 text-orange-300" />
          <p className="text-sm font-medium text-gray-900">No favorite recipes yet</p>
          <p className="text-xs text-gray-400 mt-1 text-center">
            Browse your recipes and click the heart icon to add favorites!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favorites.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onToggleFavorite={handleToggleFav}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onClick={handleView}
            />
          ))}
        </div>
      )}

      <RecipeForm
        open={showForm}
        onClose={() => { setShowForm(false); setEditingRecipe(null); }}
        onSave={handleSave}
        editRecipe={editingRecipe}
      />

      <RecipeDetail
        recipe={viewingRecipe}
        onClose={() => setViewingRecipe(null)}
        onToggleFavorite={handleToggleFav}
      />
    </div>
  );
}
