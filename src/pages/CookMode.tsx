import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ChefHat, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, CheckCircle } from "lucide-react";
import { getRecipes, getCookingSession, startCookingSession, updateCookingSession, endCookingSession, getRecipeById } from "@/store/db";
import type { Recipe, CookingSession } from "@/types";

export default function CookMode() {
  const [params] = useSearchParams();
  const recipeIdParam = params.get("recipe");
  const [recipes] = useState<Recipe[]>(() => getRecipes());
  const [selectedId, setSelectedId] = useState(recipeIdParam || recipes[0]?.id || "");
  const recipe = useMemo(() => getRecipeById(selectedId), [selectedId]);

  const [session, setSession] = useState<CookingSession | null>(null);
  const [timer, setTimer] = useState(0);
  const [active, setActive] = useState(false);

  // load or start session
  useEffect(() => {
    if (!selectedId) return;
    let s = getCookingSession(selectedId);
    if (!s) s = startCookingSession(selectedId);
    setSession(s);
    setTimer(s.timerSeconds || 0);
    setActive(!!s.timerActive);
  }, [selectedId]);

  // tick
  useEffect(() => {
    if (!active || !session) return;
    const id = setInterval(() => {
      setTimer(t => {
        const nt = t + 1;
        return nt;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [active, session]);

  // persist timer
  useEffect(() => {
    if (session && selectedId) {
      updateCookingSession(selectedId, { timerSeconds: timer, timerActive: active });
    }
  }, [timer, active]);

  if (!recipe || !session) {
    return (
      <div className="text-center py-20">
        <ChefHat className="h-12 w-12 text-orange-300 mx-auto mb-3" />
        <p className="text-gray-500">Select a recipe to start cooking.</p>
      </div>
    );
  }

  const stepIdx = session.currentStep;
  const stepText = recipe.instructions[stepIdx] || "Done!";
  const totalSteps = recipe.instructions.length;
  const progressPct = Math.round(((stepIdx) / totalSteps) * 100);

  const next = () => {
    const ns = Math.min(stepIdx + 1, totalSteps - 1);
    updateCookingSession(recipe.id, { currentStep: ns });
    setSession(s => s ? { ...s, currentStep: ns } : s);
  };
  const prev = () => {
    const ps = Math.max(stepIdx - 1, 0);
    updateCookingSession(recipe.id, { currentStep: ps });
    setSession(s => s ? { ...s, currentStep: ps } : s);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  };

  const finishCooking = () => {
    endCookingSession(recipe.id);
    setSession(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cook Mode</h1>
          <p className="text-sm text-gray-500">Hands-off step-by-step cooking</p>
        </div>
        <select
          value={selectedId}
          onChange={e=>setSelectedId(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          {recipes.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
      </div>

      <div className="rounded-2xl border border-orange-200 bg-white shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-rose-600 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-sm text-orange-100">Cooking</div>
            <div className="text-xl font-bold">{recipe.title}</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono font-bold">{formatTime(timer)}</div>
            <div className="text-xs text-orange-100">elapsed</div>
          </div>
        </div>

        {/* Progress */}
        <div className="px-6 py-3 bg-orange-50/50 border-b border-orange-100">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>Step {Math.min(stepIdx+1, totalSteps)} / {totalSteps}</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2 bg-orange-100 rounded-full overflow-hidden">
            <div className="h-full bg-orange-500 transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* Step */}
        <div className="px-6 py-8">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-full bg-orange-500 text-white flex items-center justify-center text-lg font-bold shrink-0">
              {stepIdx+1}
            </div>
            <p className="text-lg text-gray-800 leading-relaxed">{stepText}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="px-6 py-4 bg-gray-50 border-t flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-2">
            <button onClick={prev} disabled={stepIdx===0}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white disabled:opacity-40 flex items-center gap-1">
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
            <button onClick={next} disabled={stepIdx >= totalSteps-1}
              className="px-4 py-2 rounded-lg bg-orange-500 text-white disabled:opacity-40 flex items-center gap-1">
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="flex gap-2">
            <button onClick={()=>setActive(!active)}
              className="px-3 py-2 rounded-lg bg-white border border-gray-300 flex items-center gap-1 text-sm">
              {active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {active ? "Pause" : "Resume"}
            </button>
            <button onClick={()=>setTimer(0)}
              className="px-3 py-2 rounded-lg bg-white border border-gray-300 text-sm flex items-center gap-1">
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>
        </div>

        {/* Ingredients checklist */}
        <div className="px-6 py-5 border-t">
          <h3 className="text-sm font-semibold mb-2 text-gray-700">Ingredients check-off</h3>
          <div className="grid sm:grid-cols-2 gap-2">
            {recipe.ingredients.map((ing,i)=>(
              <label key={i} className="text-sm text-gray-700 flex items-center gap-2">
                <input type="checkbox" className="rounded text-orange-500 focus:ring-orange-500" />
                {ing.amount} {ing.unit} {ing.name}
              </label>
            ))}
          </div>
        </div>

        {/* Finish */}
        <div className="px-6 py-4 border-t bg-emerald-50/60 flex items-center justify-between">
          <div className="text-sm text-emerald-800">Finished cooking? Mark it done!</div>
          <button onClick={finishCooking}
            className="px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 flex items-center gap-2">
            <CheckCircle className="h-4 w-4" /> Done
          </button>
        </div>
      </div>

      <div className="text-center text-xs text-gray-400">
        Tip: keep this page open while cooking. The timer runs in-page.
      </div>
    </div>
  );
}
