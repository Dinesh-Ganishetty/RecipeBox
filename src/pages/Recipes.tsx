import { useState, useMemo } from "react";
import { Plus, Search, X, Sparkles, TrendingUp, Timer, Salad } from "lucide-react";
import {
  getRecipes,
  addRecipe,
  updateRecipe,
  deleteRecipe,
  toggleFavorite,
  startCookingSession,
} from "@/store/db";
import type { Recipe } from "@/types";
import RecipeCard from "@/components/RecipeCard";
import RecipeForm from "@/components/RecipeForm";
import RecipeDetail from "@/components/RecipeDetail";
import { useNavigate } from "react-router-dom";

const ALL_CUISINES = ["Italian", "American", "Thai", "Mexican", "Indian", "Chinese", "Japanese", "Mediterranean", "French", "Korean", "Greek", "Middle Eastern"];

export default function Recipes() {
  const [recipes, setRecipes] = useState<Recipe[]>(() => getRecipes());
  const [search, setSearch] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [dietFilter, setDietFilter] = useState("all");
  const [sort, setSort] = useState<"new"|"rating"|"time"|"popular">("new");
  const [showForm, setShowForm] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [viewingRecipe, setViewingRecipe] = useState<Recipe | null>(null);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    let result = [...recipes];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some((t) => t.includes(q)) ||
          r.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    }
    if (cuisineFilter !== "all") result = result.filter((r) => r.cuisine === cuisineFilter);
    if (difficultyFilter !== "all") result = result.filter((r) => r.difficulty === difficultyFilter);
    if (timeFilter !== "all") {
      const m = parseInt(timeFilter);
      result = result.filter(r => (r.prepTime + r.cookTime) <= m);
    }
    if (dietFilter !== "all") {
      result = result.filter(r => r.tags.includes(dietFilter));
    }
    if (sort === "rating") result.sort((a,b) => (b.rating||0) - (a.rating||0));
    if (sort === "time") result.sort((a,b) => (a.prepTime + a.cookTime) - (b.prepTime + b.cookTime));
    if (sort === "new") result.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return result;
  }, [recipes, search, cuisineFilter, difficultyFilter, timeFilter, dietFilter, sort]);

  const quickTags = ["vegetarian", "healthy", "quick", "dessert", "low-carb", "spicy", "baking"];

  const handleSave = (data: Omit<Recipe, "id" | "createdAt">) => {
    if (editingRecipe) updateRecipe(editingRecipe.id, data);
    else addRecipe(data);
    setRecipes(getRecipes());
    setEditingRecipe(null);
  };

  const stats = {
    total: recipes.length,
    favorites: recipes.filter(r=>r.favorite).length,
    avgRating: (recipes.reduce((a,r)=>a+(r.rating||0),0) / recipes.length).toFixed(1),
    quick: recipes.filter(r=>(r.prepTime+r.cookTime) <= 30).length
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Recipes</h1>
          <p className="mt-1 text-sm text-gray-500">
            Browse, search, and manage your recipe collection
          </p>
        </div>
        <button
          onClick={() => { setEditingRecipe(null); setShowForm(true); }}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:from-orange-600 hover:to-rose-700 transition-all shadow"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Recipe</span>
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat icon={<Salad className="h-4 w-4" />} label="Recipes" value={stats.total} />
        <Stat icon={<Sparkles className="h-4 w-4" />} label="Avg rating" value={stats.avgRating} tone="amber"/>
        <Stat icon={<TrendingUp className="h-4 w-4" />} label="Favorites" value={stats.favorites} tone="rose"/>
        <Stat icon={<Timer className="h-4 w-4" />} label="≤ 30 min" value={stats.quick} tone="emerald"/>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search recipes, tags, ingredients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
        </div>
        <select value={cuisineFilter} onChange={e=>setCuisineFilter(e.target.value)} className="rounded-lg border border-gray-300 py-2.5 pl-3 pr-8 text-sm">
          <option value="all">All Cuisines</option>
          {ALL_CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={difficultyFilter} onChange={e=>setDifficultyFilter(e.target.value)} className="rounded-lg border border-gray-300 py-2.5 pl-3 pr-8 text-sm">
          <option value="all">Any level</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <select value={timeFilter} onChange={e=>setTimeFilter(e.target.value)} className="rounded-lg border border-gray-300 py-2.5 pl-3 pr-8 text-sm">
          <option value="all">Any time</option>
          <option value="15">≤ 15 min</option>
          <option value="30">≤ 30 min</option>
          <option value="60">≤ 60 min</option>
        </select>
        <select value={sort} onChange={e=>setSort(e.target.value as any)} className="rounded-lg border border-gray-300 py-2.5 pl-3 pr-8 text-sm">
          <option value="new">Newest</option>
          <option value="rating">Top rated</option>
          <option value="time">Quickest</option>
        </select>
      </div>

      {/* Quick tag filters */}
      <div className="flex gap-2 flex-wrap items-center">
        {quickTags.map(tag => (
          <button
            key={tag}
            onClick={() => setDietFilter(dietFilter===tag ? "all" : tag)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              dietFilter===tag ? "bg-orange-500 text-white" : "bg-orange-50 text-orange-700 hover:bg-orange-100"
            }`}
          >
            #{tag}
          </button>
        ))}
        {(search || cuisineFilter !== "all" || difficultyFilter !== "all" || timeFilter !== "all" || dietFilter !== "all") && (
          <button onClick={()=>{
            setSearch(""); setCuisineFilter("all"); setDifficultyFilter("all"); setTimeFilter("all"); setDietFilter("all");
          }} className="text-xs text-gray-500 flex items-center gap-1 ml-2"><X className="h-3 w-3" /> Clear</button>
        )}
      </div>

      {/* Recipe Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-orange-200 bg-white p-12">
          <div className="mb-3 text-4xl">🍳</div>
          <p className="text-sm font-medium text-gray-900">No recipes found</p>
          <p className="text-xs text-gray-400 mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onToggleFavorite={(id)=>{
                toggleFavorite(id);
                setRecipes(getRecipes());
              }}
              onEdit={(r)=>{ setEditingRecipe(r); setShowForm(true); }}
              onDelete={(id)=>{ deleteRecipe(id); setRecipes(getRecipes()); }}
              onClick={(r)=>setViewingRecipe(r)}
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
        onToggleFavorite={(id)=>{ toggleFavorite(id); setRecipes(getRecipes()); }}
        onStartCook={(id)=>{
          startCookingSession(id);
          setViewingRecipe(null);
          navigate(`/cook?recipe=${id}`);
        }}
      />
    </div>
  );
}

function Stat({ icon, label, value, tone="orange" }: { icon: React.ReactNode; label: string; value: any; tone?: string }) {
  const tones: Record<string,string> = {
    orange: "bg-orange-50 text-orange-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };
  return (
    <div className="rounded-xl border border-orange-100 bg-white px-4 py-3 flex items-center gap-3">
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tones[tone] || tones.orange}`}>{icon}</div>
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-lg font-bold text-gray-900">{value}</div>
      </div>
    </div>
  );
}
