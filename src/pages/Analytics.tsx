import { useMemo } from "react";
import { getRecipes, getTopCooked, getReviews, getMealPlan } from "@/store/db";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid, Legend } from "recharts";

export default function Analytics() {
  const recipes = useMemo(() => getRecipes(), []);
  const topCooked = getTopCooked(6);
  const reviews = getReviews();
  const mealPlan = getMealPlan();

  const byCuisine = Object.entries(
    recipes.reduce((acc: Record<string, number>, r) => {
      acc[r.cuisine] = (acc[r.cuisine] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const avgCookTime = Math.round(recipes.reduce((a,r)=>a+r.prepTime+r.cookTime,0) / recipes.length);
  const totalCalories = recipes.reduce((a,r)=>a+(r.nutrition?.calories||0),0);

  const ratingDist = [1,2,3,4,5].map(star => ({
    stars: `${star}★`,
    count: reviews.filter(r => r.rating === star).length
  }));

  const mealsByType = ["breakfast","lunch","dinner","snack"].map(m => ({
    type: m,
    count: mealPlan.filter(e => e.mealType === m).length
  }));

  const COLORS = ["#fb923c", "#f97316", "#ea580c", "#fbbf24", "#22c55e", "#06b6d4", "#8b5cf6", "#ec4899"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">Insights from your cooking history</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Box label="Total Recipes" value={recipes.length} />
        <Box label="Avg Cook Time" value={`${avgCookTime} min`} />
        <Box label="Favorites" value={recipes.filter(r=>r.favorite).length} />
        <Box label="Total Reviews" value={reviews.length} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white border border-orange-100 p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">Cuisine distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={byCuisine} cx="50%" cy="50%" dataKey="value" nameKey="name" outerRadius={90} innerRadius={45}>
                {byCuisine.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl bg-white border border-orange-100 p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">Meal plan breakdown</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={mealsByType}>
              <XAxis dataKey="type" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#fb923c" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl bg-white border border-orange-100 p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">Rating distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={ratingDist}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="stars" />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#f59e0b" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl bg-white border border-orange-100 p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">Most cooked recipes</h2>
          <div className="space-y-2">
            {topCooked.length === 0 ? (
              <p className="text-xs text-gray-400">Cook some recipes in Cook Mode to see stats.</p>
            ) : topCooked.map((t, i) => (
              <div key={t.recipe.id} className="flex items-center justify-between">
                <div className="text-sm text-gray-700 truncate">{i+1}. {t.recipe.title}</div>
                <div className="text-xs font-semibold text-orange-600">{t.count}x</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-orange-100 p-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-2">Nutrition insight</h2>
        <p className="text-xs text-gray-500">Average calories per recipe: <strong>{Math.round(totalCalories / recipes.length)} kcal</strong></p>
      </div>
    </div>
  );
}

function Box({ label, value }: { label: string; value: any }) {
  return (
    <div className="rounded-xl border border-orange-100 bg-white p-4">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
    </div>
  );
}
