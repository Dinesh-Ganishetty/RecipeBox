import { useState, useMemo } from "react";
import { Plus, Trash2, AlertTriangle, Package, Clock } from "lucide-react";
import { getPantry, addPantryItem, deletePantryItem, GROCERY_CATEGORIES, getRecipes, canMakeRecipe } from "@/store/db";
import type { PantryItem, Recipe } from "@/types";
import { cn } from "@/utils/cn";

export default function Pantry() {
  const [items, setItems] = useState<PantryItem[]>(() => getPantry());
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState("");
  const [category, setCategory] = useState("Pantry");
  const [expiry, setExpiry] = useState("");

  const refresh = () => setItems(getPantry());
  const recipes = useMemo(() => getRecipes(), []);

  const canCook: Recipe[] = useMemo(() => {
    return recipes.filter(r => canMakeRecipe(r.id).missing.length === 0);
  }, [recipes, items]);

  const expiringSoon = items.filter(p => {
    if (!p.expiryDate) return false;
    const days = (new Date(p.expiryDate).getTime() - Date.now()) / 86400000;
    return days <= 5 && days >= 0;
  });

  const handleAdd = () => {
    if (!name.trim()) return;
    addPantryItem({
      name: name.trim(),
      amount: parseFloat(amount) || 1,
      unit: unit || "unit",
      category,
      expiryDate: expiry || undefined,
    });
    setName(""); setAmount(""); setUnit(""); setExpiry("");
    refresh();
  };

  const grouped: Record<string, PantryItem[]> = {};
  for (const cat of GROCERY_CATEGORIES) grouped[cat] = [];
  items.forEach(i => {
    if (grouped[i.category]) grouped[i.category].push(i);
    else (grouped["Other"] ??= []).push(i);
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pantry</h1>
          <p className="text-sm text-gray-500">{items.length} items · {canCook.length} recipes you can cook tonight</p>
        </div>
      </div>

      {expiringSoon.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          <span><strong>{expiringSoon.length}</strong> item{expiringSoon.length>1?"s":""} expiring soon: {expiringSoon.map(e=>e.name).join(", ")}</span>
        </div>
      )}

      {/* add */}
      <div className="flex flex-wrap gap-2 rounded-xl bg-white p-4 border border-orange-100">
        <input className="flex-1 min-w-[140px] rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
          placeholder="Item name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="w-20 rounded-lg border border-gray-300 px-3 py-2.5 text-sm" placeholder="Qty"
          value={amount} onChange={e=>setAmount(e.target.value)} type="number" />
        <input className="w-24 rounded-lg border border-gray-300 px-3 py-2.5 text-sm" placeholder="Unit"
          value={unit} onChange={e=>setUnit(e.target.value)} />
        <input className="w-40 rounded-lg border border-gray-300 px-3 py-2.5 text-sm" type="date"
          value={expiry} onChange={e=>setExpiry(e.target.value)} />
        <select className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm" value={category} onChange={e=>setCategory(e.target.value)}>
          {GROCERY_CATEGORIES.map(c=> <option key={c}>{c}</option>)}
        </select>
        <button onClick={handleAdd} className="rounded-lg bg-gradient-to-r from-orange-500 to-rose-600 text-white px-4 py-2.5 text-sm hover:from-orange-600 hover:to-rose-700 flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>

      {/* what you can cook */}
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
        <h3 className="text-sm font-semibold text-emerald-800 mb-2 flex items-center gap-2">
          <Package className="h-4 w-4" /> You can cook right now
        </h3>
        {canCook.length === 0 ? (
          <p className="text-xs text-emerald-700">Add more pantry items to unlock recipes.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {canCook.slice(0, 8).map(r => (
              <span key={r.id} className="text-xs bg-white border border-emerald-200 rounded-full px-3 py-1 text-emerald-700">{r.title}</span>
            ))}
          </div>
        )}
      </div>

      {/* inventory */}
      <div className="grid md:grid-cols-2 gap-4">
        {GROCERY_CATEGORIES.filter(c => grouped[c]?.length).map(cat => (
          <div key={cat} className="rounded-xl bg-white border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-4 py-2 border-b text-sm font-semibold text-gray-700">
              {cat} <span className="text-gray-400 text-xs">({grouped[cat].length})</span>
            </div>
            <div className="divide-y divide-gray-50">
              {grouped[cat].map(p => {
                const expDays = p.expiryDate ? Math.ceil((new Date(p.expiryDate).getTime() - Date.now())/86400000) : null;
                return (
                  <div key={p.id} className="flex items-center justify-between px-4 py-2.5">
                    <div className="flex-1">
                      <div className="text-sm text-gray-900">{p.name} <span className="text-gray-400 text-xs">· {p.amount} {p.unit}</span></div>
                      {expDays !== null && (
                        <div className={cn("text-[11px] flex items-center gap-1",
                          expDays < 0 ? "text-red-500" : expDays <= 3 ? "text-amber-600" : "text-gray-400"
                        )}>
                          <Clock className="h-3 w-3" />
                          {expDays < 0 ? `expired ${Math.abs(expDays)}d ago` :
                           expDays === 0 ? "expires today" :
                           `expires in ${expDays}d`}
                        </div>
                      )}
                    </div>
                    <button onClick={()=>{ deletePantryItem(p.id); refresh(); }} className="p-1.5 text-gray-300 hover:text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
