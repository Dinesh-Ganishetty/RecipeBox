import { Clock, Users, Heart, Flame, Star } from "lucide-react";
import { cn } from "@/utils/cn";
import type { Recipe } from "@/types";
import { canMakeRecipe, getCookCount } from "@/store/db";

interface Props {
  recipe: Recipe;
  onToggleFavorite: (id: string) => void;
  onEdit: (recipe: Recipe) => void;
  onDelete: (id: string) => void;
  onClick: (recipe: Recipe) => void;
}

const difficultyColors = {
  easy: "bg-green-100 text-green-700",
  medium: "bg-amber-100 text-amber-700",
  hard: "bg-red-100 text-red-700",
};

export default function RecipeCard({ recipe, onToggleFavorite, onEdit, onDelete, onClick }: Props) {
  const avail = canMakeRecipe(recipe.id);
  const pantryPct = Math.round((avail.haveCount / recipe.ingredients.length) * 100);
  const cooked = getCookCount(recipe.id);

  return (
    <div className="group relative overflow-hidden rounded-xl border border-orange-100 bg-white shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5">
      <button
        onClick={(e) => { e.stopPropagation(); onToggleFavorite(recipe.id); }}
        className={cn(
          "absolute right-3 top-3 z-10 rounded-full p-2 transition-all",
          recipe.favorite
            ? "bg-red-50 text-red-500 shadow-sm"
            : "bg-white/80 text-gray-400 opacity-0 group-hover:opacity-100"
        )}
      >
        <Heart className={cn("h-4 w-4", recipe.favorite && "fill-current")} />
      </button>

      <div
        className="flex h-36 items-center justify-center bg-gradient-to-br from-orange-100 to-rose-100 cursor-pointer relative"
        onClick={() => onClick(recipe)}
      >
        <UtensilsCrossed className="h-12 w-12 text-orange-300" />
        {/* Rating badge */}
        {recipe.rating && (
          <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-xs font-semibold text-amber-600 shadow-sm">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {recipe.rating.toFixed(1)}
          </div>
        )}
        {cooked > 0 && (
          <div className="absolute right-3 bottom-3 rounded-full bg-emerald-500/95 text-white text-[10px] px-2 py-1 font-medium">
            Cooked {cooked}x
          </div>
        )}
      </div>

      <div className="p-4 cursor-pointer" onClick={() => onClick(recipe)}>
        <div className="mb-2 flex items-center gap-2 flex-wrap">
          <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", difficultyColors[recipe.difficulty])}>
            {recipe.difficulty}
          </span>
          <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-600">
            {recipe.cuisine}
          </span>
        </div>

        <h3 className="mb-1 text-sm font-semibold text-gray-900 line-clamp-1">{recipe.title}</h3>
        <p className="mb-3 text-xs text-gray-500 line-clamp-2">{recipe.description}</p>

        <div className="flex items-center gap-3 text-xs text-gray-400 mb-2">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {recipe.prepTime + recipe.cookTime} min
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {recipe.servings}
          </span>
          {recipe.nutrition && (
            <span className="flex items-center gap-1">
              <Flame className="h-3 w-3" />
              {recipe.nutrition.calories} kcal
            </span>
          )}
        </div>

        {/* Pantry match bar */}
        <div className="mb-1">
          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
            <span>Pantry match</span>
            <span>{pantryPct}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-gray-100">
            <div
              className={cn("h-1.5 rounded-full transition-all",
                pantryPct > 70 ? "bg-emerald-500" :
                pantryPct > 40 ? "bg-amber-400" : "bg-orange-400"
              )}
              style={{ width: `${pantryPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex border-t border-orange-50 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(recipe); }}
          className="flex-1 px-3 py-2 text-xs font-medium text-orange-600 hover:bg-orange-50 transition-colors"
        >
          Edit
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(recipe.id); }}
          className="flex-1 px-3 py-2 text-xs font-medium text-red-500 hover:bg-red-50 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

function UtensilsCrossed({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16.5 3v.5A3.5 3.5 0 0 1 13 7h-2" />
      <path d="M10.5 3v.5A3.5 3.5 0 0 0 7 7H5" />
      <path d="M9 7v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7" />
      <path d="M18 3v18" />
      <path d="M21 3v1a3 3 0 0 1-3 3" />
      <path d="M21 7v14" />
    </svg>
  );
}
