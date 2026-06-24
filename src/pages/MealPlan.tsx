import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2, Users, Copy, Download } from "lucide-react";
import { getMealPlan, addMealPlanEntry, removeMealPlanEntry, getRecipes } from "@/store/db";
import type { MealPlanEntry } from "@/types";
import { cn } from "@/utils/cn";

const MEAL_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};
const MEAL_COLORS: Record<string, string> = {
  breakfast: "border-l-yellow-400",
  lunch: "border-l-green-400",
  dinner: "border-l-blue-400",
  snack: "border-l-purple-400",
};

function getWeekDates(ref: Date): Date[] {
  const start = new Date(ref);
  start.setDate(start.getDate() - start.getDay());
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function formatDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDisplay(d: Date): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }).format(d);
}

export default function MealPlan() {
  const [weekRef, setWeekRef] = useState(new Date());
  const [plan, setPlan] = useState<MealPlanEntry[]>(() => getMealPlan());
  const [recipes, setRecipes] = useState(() => getRecipes());
  const [addingFor, setAddingFor] = useState<{ date: string; mealType: string } | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState("");
  const [guests, setGuests] = useState(1);

  const weekDates = useMemo(() => getWeekDates(weekRef), [weekRef]);

  const refresh = () => {
    setPlan(getMealPlan());
    setRecipes(getRecipes());
  };

  const getEntriesForDate = (dateKey: string): MealPlanEntry[] => {
    return plan.filter((e) => e.date === dateKey);
  };

  const getRecipeTitle = (recipeId: string): string => {
    return recipes.find((r) => r.id === recipeId)?.title || "Unknown";
  };

  const handleAdd = () => {
    if (!addingFor || !selectedRecipe) return;
    addMealPlanEntry({
      recipeId: selectedRecipe,
      date: addingFor.date,
      mealType: addingFor.mealType as "breakfast" | "lunch" | "dinner" | "snack",
      notes: "",
      guests: guests > 1 ? guests : undefined,
    });
    setAddingFor(null);
    setSelectedRecipe("");
    setGuests(1);
    refresh();
  };

  const handleRemove = (id: string) => {
    removeMealPlanEntry(id);
    refresh();
  };

  const prevWeek = () => {
    const d = new Date(weekRef);
    d.setDate(d.getDate() - 7);
    setWeekRef(d);
  };

  const nextWeek = () => {
    const d = new Date(weekRef);
    d.setDate(d.getDate() + 7);
    setWeekRef(d);
  };

  // smarter suggestions
  const suggested = useMemo(() => {
    return recipes.sort((a,b)=>(b.rating||0)-(a.rating||0)).slice(0,4);
  }, [recipes]);

  const exportWeek = () => {
    const weekKeys = weekDates.map(formatDateKey);
    const weekPlan = plan.filter(e => weekKeys.includes(e.date));
    const csv = "Date,Meal,Recipe,Guests\n" + weekPlan.map(e => {
      const r = recipes.find(r => r.id === e.recipeId);
      return `${e.date},${e.mealType},"${r?.title || ""}",${e.guests||""}`;
    }).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "meal-plan.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const duplicateWeek = () => {
    const weekKeys = weekDates.map(formatDateKey);
    const weekPlan = plan.filter(e => weekKeys.includes(e.date));
    weekPlan.forEach(e => {
      const d = new Date(e.date);
      d.setDate(d.getDate() + 7);
      addMealPlanEntry({
        recipeId: e.recipeId,
        date: formatDateKey(d),
        mealType: e.mealType,
        notes: e.notes,
        guests: e.guests,
      });
    });
    refresh();
  };

  const mealTypeOrder = ["breakfast", "lunch", "dinner", "snack"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meal Plan</h1>
          <p className="mt-1 text-sm text-gray-500">Plan your meals for the week · drag-free quick add</p>
        </div>
        <div className="flex gap-2">
          <button onClick={duplicateWeek} className="flex items-center gap-1 text-xs px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Copy className="h-3.5 w-3.5" /> Duplicate week
          </button>
          <button onClick={exportWeek} className="flex items-center gap-1 text-xs px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* Week Navigation */}
      <div className="flex items-center justify-between rounded-xl border border-orange-100 bg-white p-4">
        <button onClick={prevWeek} className="rounded-lg p-2 text-gray-500 hover:bg-orange-50 hover:text-orange-600">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-900">
            {formatDisplay(weekDates[0])} - {formatDisplay(weekDates[6])}
          </p>
          <p className="text-xs text-orange-500">Drag recipes in · set servings</p>
        </div>
        <button onClick={nextWeek} className="rounded-lg p-2 text-gray-500 hover:bg-orange-50 hover:text-orange-600">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Suggested quick-add */}
      <div className="rounded-xl bg-gradient-to-r from-orange-50 to-rose-50 border border-orange-100 p-3">
        <div className="text-xs font-semibold text-orange-700 mb-2">⭐ Top rated – quick add to today</div>
        <div className="flex gap-2 flex-wrap">
          {suggested.map(r => (
            <button key={r.id}
              onClick={()=>{
                const todayKey = formatDateKey(new Date());
                addMealPlanEntry({ recipeId: r.id, date: todayKey, mealType: "dinner", notes: ""});
                refresh();
              }}
              className="text-xs bg-white border border-orange-200 rounded-full px-3 py-1.5 hover:bg-orange-100 text-orange-700"
            >
              {r.title} · {(r.rating||0).toFixed(1)}★
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Grid */}
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {weekDates.map((date) => {
          const dateKey = formatDateKey(date);
          const dayEntries = getEntriesForDate(dateKey);
          const isToday = formatDateKey(new Date()) === dateKey;

          return (
            <div
              key={dateKey}
              className={cn(
                "rounded-xl border bg-white p-3",
                isToday ? "border-orange-400 ring-1 ring-orange-200" : "border-gray-200"
              )}
            >
              <div className="mb-2 text-center">
                <p className={cn("text-xs font-semibold", isToday ? "text-orange-600" : "text-gray-900")}>
                  {new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date)}
                </p>
                <p className={cn("text-lg font-bold", isToday ? "text-orange-500" : "text-gray-700")}>
                  {date.getDate()}
                </p>
              </div>

              <div className="space-y-1.5">
                {mealTypeOrder.map((mt) => {
                  const entry = dayEntries.find((e) => e.mealType === mt);
                  return (
                    <div
                      key={mt}
                      className={cn(
                        "rounded-lg border-l-2 px-2 py-1.5 text-xs transition-colors group",
                        MEAL_COLORS[mt],
                        entry ? "bg-gray-50" : "bg-gray-50/50 hover:bg-orange-50 cursor-pointer"
                      )}
                      onClick={() => {
                        if (!entry) {
                          setAddingFor({ date: dateKey, mealType: mt });
                          setSelectedRecipe("");
                          setGuests(1);
                        }
                      }}
                    >
                      {entry ? (
                        <div className="flex items-center justify-between gap-1">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-gray-700 truncate">{getRecipeTitle(entry.recipeId)}</p>
                            <p className="text-[10px] text-gray-400 flex items-center gap-1">
                              {MEAL_LABELS[mt]}
                              {entry.guests && entry.guests > 1 && (
                                <span className="inline-flex items-center gap-0.5 text-orange-600">
                                  <Users className="h-2.5 w-2.5" />{entry.guests}
                                </span>
                              )}
                            </p>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleRemove(entry.id); }}
                            className="ml-1 shrink-0 p-0.5 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-gray-400">
                          <Plus className="h-3 w-3" />
                          <span className="text-[10px]">{MEAL_LABELS[mt]}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Meal Modal */}
      {addingFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl mx-4">
            <h2 className="mb-1 text-lg font-semibold text-gray-900">Add to Meal Plan</h2>
            <p className="mb-4 text-sm text-gray-400">
              {MEAL_LABELS[addingFor.mealType]} on {addingFor.date}
            </p>
            <select
              value={selectedRecipe}
              onChange={(e) => setSelectedRecipe(e.target.value)}
              className="mb-3 w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="">Select a recipe...</option>
              {recipes.map((r) => (
                <option key={r.id} value={r.id}>{r.title} · {(r.rating||0).toFixed(1)}★</option>
              ))}
            </select>
            <div className="mb-4">
              <label className="block text-xs text-gray-500 mb-1">Guests / scale servings</label>
              <input type="number" min={1} max={12} value={guests} onChange={e=>setGuests(parseInt(e.target.value)||1)}
                className="w-full rounded-lg border border-gray-300 py-2 px-3 text-sm" />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setAddingFor(null)}
                className="flex-1 rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!selectedRecipe}
                className="flex-1 rounded-lg bg-gradient-to-r from-orange-500 to-rose-600 py-2.5 text-sm font-medium text-white hover:from-orange-600 hover:to-rose-700 disabled:opacity-50 transition-all"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
