import { useState } from "react";
import { X, Clock, Users, Heart, ChefHat, ListOrdered, Star, MessageSquare, Play } from "lucide-react";
import { cn } from "@/utils/cn";
import type { Recipe } from "@/types";
import { getReviews, addReview, canMakeRecipe, getCookCount } from "@/store/db";
import { Link } from "react-router-dom";

interface Props {
  recipe: Recipe | null;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onStartCook?: (id: string) => void;
}

const difficultyColors = {
  easy: "bg-green-100 text-green-700",
  medium: "bg-amber-100 text-amber-700",
  hard: "bg-red-100 text-red-700",
};

export default function RecipeDetail({ recipe, onClose, onToggleFavorite, onStartCook }: Props) {
  const [scale, setScale] = useState(1);
  const [newRating, setNewRating] = useState(0);
  const [comment, setComment] = useState("");
  const [author] = useState("You");

  if (!recipe) return null;

  const reviews = getReviews(recipe.id);
  const cookedCount = getCookCount(recipe.id);
  const pantry = canMakeRecipe(recipe.id);

  const scaledIngredients = recipe.ingredients.map(i => ({
    ...i,
    amount: Math.round(i.amount * scale * 100) / 100,
  }));

  const handleSubmitReview = () => {
    if (newRating < 1) return;
    addReview({
      recipeId: recipe.id,
      rating: newRating,
      comment,
      author
    });
    setNewRating(0);
    setComment("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 backdrop-blur-sm pt-4 pb-8">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl mx-4 overflow-hidden mb-8">
        <div className="relative h-56 bg-gradient-to-br from-orange-200 via-rose-100 to-orange-100">
          <button
            onClick={onClose}
            className="absolute left-4 top-4 rounded-full bg-white/80 p-2 text-gray-600 hover:bg-white shadow-sm backdrop-blur-sm"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            onClick={() => onToggleFavorite(recipe.id)}
            className="absolute right-4 top-4 rounded-full bg-white/80 p-2 shadow-sm backdrop-blur-sm hover:bg-white"
          >
            <Heart className={cn("h-5 w-5", recipe.favorite ? "fill-red-500 text-red-500" : "text-gray-600")} />
          </button>
          <div className="absolute bottom-4 left-4 right-4">
            <h1 className="text-2xl font-bold text-white drop-shadow-lg">{recipe.title}</h1>
            {recipe.author && <p className="text-sm text-white/90 drop-shadow">by {recipe.author}</p>}
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <Clock className="h-4 w-4" /> {recipe.prepTime + recipe.cookTime} min
            </div>
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <Users className="h-4 w-4" /> {recipe.servings} servings
            </div>
            {recipe.rating && (
              <div className="flex items-center gap-1 text-sm text-amber-600 font-medium">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {recipe.rating.toFixed(1)} · {reviews.length} reviews
              </div>
            )}
            {cookedCount > 0 && (
              <div className="text-xs text-emerald-600 font-medium">Cooked {cookedCount}×</div>
            )}
            <span className={cn("rounded-full px-3 py-0.5 text-xs font-medium", difficultyColors[recipe.difficulty])}>
              {recipe.difficulty}
            </span>
            <span className="rounded-full bg-orange-50 px-3 py-0.5 text-xs font-medium text-orange-600">
              {recipe.cuisine}
            </span>
          </div>

          <p className="text-sm text-gray-600">{recipe.description}</p>

          {/* Nutrition */}
          {recipe.nutrition && (
            <div className="rounded-xl border border-green-100 bg-green-50/40 p-4">
              <p className="text-xs font-semibold text-gray-700 mb-2">Nutrition per serving</p>
              <div className="grid grid-cols-4 gap-3 text-center">
                <div><div className="text-lg font-bold text-gray-900">{recipe.nutrition.calories}</div><div className="text-[11px] text-gray-500">kcal</div></div>
                <div><div className="text-lg font-bold text-gray-900">{recipe.nutrition.protein}g</div><div className="text-[11px] text-gray-500">protein</div></div>
                <div><div className="text-lg font-bold text-gray-900">{recipe.nutrition.carbs}g</div><div className="text-[11px] text-gray-500">carbs</div></div>
                <div><div className="text-lg font-bold text-gray-900">{recipe.nutrition.fat}g</div><div className="text-[11px] text-gray-500">fat</div></div>
              </div>
            </div>
          )}

          {/* Pantry status */}
          <div className={cn("rounded-lg px-3 py-2 text-xs",
            pantry.missing.length === 0
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          )}>
            {pantry.missing.length === 0
              ? "✅ You have all ingredients in pantry!"
              : `Missing from pantry: ${pantry.missing.join(", ")}`
            }
          </div>

          {recipe.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {recipe.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Scale servings */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-700">Servings scale:</span>
            {[0.5,1,1.5,2,3].map(s => (
              <button key={s}
                onClick={() => setScale(s)}
                className={cn("px-3 py-1 rounded-lg text-xs font-medium",
                  scale===s ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600"
                )}
              >
                ×{s}
              </button>
            ))}
          </div>

          {/* Ingredients */}
          <div>
            <h2 className="mb-3 text-sm font-semibold text-gray-900 flex items-center gap-2">
              <ListOrdered className="h-4 w-4 text-orange-500" /> Ingredients
            </h2>
            <div className="grid sm:grid-cols-2 gap-1.5">
              {scaledIngredients.map((ing, i) => (
                <label key={i} className="flex items-center gap-2 rounded-lg bg-orange-50/70 px-3 py-2 cursor-pointer hover:bg-orange-100/70">
                  <input type="checkbox" className="rounded text-orange-500 focus:ring-orange-500" />
                  <span className="text-sm text-gray-700">
                    {ing.amount > 0 && <strong>{ing.amount} {ing.unit} </strong>}{ing.name}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Cook mode CTA */}
          <div className="flex gap-3">
            <button
              onClick={() => onStartCook?.(recipe.id)}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-rose-600 px-4 py-2.5 text-sm font-medium text-white shadow hover:from-orange-600 hover:to-rose-700"
            >
              <Play className="h-4 w-4" /> Start Cook Mode
            </button>
            <Link
              to={`/cook?recipe=${recipe.id}`}
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Open Cook Mode
            </Link>
          </div>

          {/* Instructions */}
          <div>
            <h2 className="mb-3 text-sm font-semibold text-gray-900 flex items-center gap-2">
              <ChefHat className="h-4 w-4 text-orange-500" /> Instructions
            </h2>
            <ol className="space-y-3">
              {recipe.instructions.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-rose-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <p className="text-sm text-gray-600 pt-0.5">{step}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Reviews */}
          <div className="border-t pt-5">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-3">
              <MessageSquare className="h-4 w-4 text-orange-500" /> Reviews ({reviews.length})
            </h3>
            <div className="space-y-3 max-h-52 overflow-y-auto pr-2">
              {reviews.length === 0 && <p className="text-xs text-gray-400">No reviews yet. Be the first!</p>}
              {reviews.map(r => (
                <div key={r.id} className="rounded-lg bg-gray-50 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-700">{r.author}</span>
                    <span className="text-amber-500 text-xs">{"★".repeat(r.rating)}</span>
                  </div>
                  <p className="text-xs text-gray-600">{r.comment}</p>
                </div>
              ))}
            </div>
            {/* Add review */}
            <div className="mt-3 rounded-lg border border-gray-200 p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-gray-500">Your rating:</span>
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={()=>setNewRating(n)} className={cn("text-lg", newRating >= n ? "text-amber-400" : "text-gray-300")}>★</button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={comment}
                  onChange={e=>setComment(e.target.value)}
                  placeholder="Write a short review..."
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-xs"
                />
                <button onClick={handleSubmitReview}
                  className="px-3 py-2 text-xs bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
