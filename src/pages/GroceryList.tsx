import { useState, useMemo } from "react";
import { Plus, Trash2, ShoppingCart, CheckCheck, RefreshCw, DollarSign, Share2, Printer } from "lucide-react";
import {
  getGroceryList,
  addGroceryItem,
  deleteGroceryItem,
  toggleGroceryItem,
  clearCheckedItems,
  generateGroceryFromMealPlan,
  GROCERY_CATEGORIES,
  updateGroceryItem,
} from "@/store/db";
import type { GroceryItem } from "@/types";
import { cn } from "@/utils/cn";

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function GroceryList() {
  const [items, setItems] = useState<GroceryItem[]>(() => getGroceryList());
  const [newItemName, setNewItemName] = useState("");
  const [newItemAmount, setNewItemAmount] = useState("");
  const [newItemUnit, setNewItemUnit] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Other");
  const [priceMode, setPriceMode] = useState(false);
  const [storeFilter, setStoreFilter] = useState("all");

  const refresh = () => setItems(getGroceryList());

  const handleAdd = () => {
    if (!newItemName.trim()) return;
    addGroceryItem({
      name: newItemName.trim(),
      amount: parseFloat(newItemAmount) || 1,
      unit: newItemUnit || "unit",
      checked: false,
      category: newItemCategory,
    });
    setNewItemName("");
    setNewItemAmount("");
    setNewItemUnit("");
    refresh();
  };

  const handleToggle = (id: string) => {
    toggleGroceryItem(id);
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteGroceryItem(id);
    refresh();
  };

  const handleClearChecked = () => {
    clearCheckedItems();
    refresh();
  };

  const handleGenerateFromPlan = () => {
    generateGroceryFromMealPlan(getTodayKey());
    refresh();
  };

  const categorized = useMemo(() => {
    const map: Record<string, GroceryItem[]> = {};
    for (const cat of GROCERY_CATEGORIES) {
      map[cat] = [];
    }
    for (const item of items) {
      if (storeFilter !== "all" && item.store !== storeFilter) continue;
      if (map[item.category]) map[item.category].push(item);
      else map["Other"].push(item);
    }
    return map;
  }, [items, storeFilter]);

  const totalItems = items.length;
  const checkedItems = items.filter((i) => i.checked).length;
  const estimatedCost = items.reduce((a, i) => a + (i.price || 0) * i.amount, 0);
  const stores = Array.from(new Set(items.map(i => i.store).filter(Boolean)));

  const shareList = () => {
    const text = items.filter(i => !i.checked).map(i => `• ${i.amount} ${i.unit} ${i.name}`).join("\n");
    if (navigator.share) {
      navigator.share({ title: "Grocery List", text });
    } else {
      navigator.clipboard.writeText(text);
      alert("List copied to clipboard!");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Grocery List</h1>
          <p className="mt-1 text-sm text-gray-500">
            {checkedItems} of {totalItems} checked
            {estimatedCost > 0 && ` · Est. $${estimatedCost.toFixed(2)}`}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setPriceMode(!priceMode)}
            className={cn("flex items-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm transition-colors",
              priceMode ? "bg-amber-50 border-amber-200 text-amber-700" : "border-gray-300 text-gray-600 hover:bg-gray-50")}
          >
            <DollarSign className="h-4 w-4" />
            <span className="hidden sm:inline">Prices</span>
          </button>
          <button
            onClick={shareList}
            className="flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <Share2 className="h-4 w-4" />
            <span className="hidden sm:inline">Share</span>
          </button>
          <button
            onClick={()=>window.print()}
            className="flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            onClick={handleGenerateFromPlan}
            className="flex items-center gap-1.5 rounded-lg border border-orange-200 bg-white px-3 py-2.5 text-sm font-medium text-orange-600 hover:bg-orange-50"
          >
            <RefreshCw className="h-4 w-4" />
            <span className="hidden sm:inline">From Plan</span>
          </button>
          {checkedItems > 0 && (
            <button
              onClick={handleClearChecked}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50"
            >
              <CheckCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Clear checked</span>
            </button>
          )}
        </div>
      </div>

      {/* Add Item */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-orange-100 bg-white p-4">
        <input
          type="text"
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder="Add item..."
          className="flex-1 min-w-[150px] rounded-lg border border-gray-300 py-2.5 px-3 text-sm"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <input type="number" min="0" step="0.01" value={newItemAmount} onChange={(e) => setNewItemAmount(e.target.value)} placeholder="Qty"
          className="w-20 rounded-lg border border-gray-300 py-2.5 px-3 text-sm" />
        <input type="text" value={newItemUnit} onChange={(e) => setNewItemUnit(e.target.value)} placeholder="Unit"
          className="w-20 rounded-lg border border-gray-300 py-2.5 px-3 text-sm" />
        <select value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)}
          className="rounded-lg border border-gray-300 py-2.5 px-3 text-sm">
          {GROCERY_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <button onClick={handleAdd}
          className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:from-orange-600 hover:to-rose-700">
          <Plus className="h-4 w-4" /> Add
        </button>
        {stores.length > 0 && (
          <select onChange={e=>setStoreFilter(e.target.value)} value={storeFilter}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm">
            <option value="all">All stores</option>
            {stores.map(s => <option key={s} value={s!}>{s}</option>)}
          </select>
        )}
      </div>

      {/* Budget bar */}
      {estimatedCost > 0 && (
        <div className="rounded-xl bg-white border border-amber-100 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Estimated total</span>
            <span className="font-bold text-amber-700 text-lg">${estimatedCost.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Categories */}
      <div className="space-y-3">
        {GROCERY_CATEGORIES.map((cat) => {
          const catItems = categorized[cat];
          if (!catItems || catItems.length === 0) return null;
          const checkedCount = catItems.filter((i) => i.checked).length;

          return (
            <div key={cat} className="rounded-xl border border-gray-200 bg-white overflow-hidden">
              <div className="flex items-center justify-between bg-gray-50 px-4 py-2.5 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-700">{cat}</h3>
                <span className="text-xs text-gray-400">{checkedCount}/{catItems.length}</span>
              </div>
              <div className="divide-y divide-gray-50">
                {catItems.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-center justify-between px-4 py-2.5",
                      item.checked ? "bg-gray-50" : "hover:bg-orange-50/30"
                    )}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleToggle(item.id)}
                        className="h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                      />
                      <span className={cn("text-sm", item.checked ? "text-gray-400 line-through" : "text-gray-700")}>
                        {item.name}
                      </span>
                      <span className={cn("text-xs", item.checked ? "text-gray-300" : "text-gray-400")}>
                        {item.amount} {item.unit}
                      </span>
                      {priceMode ? (
                        <input
                          type="number" step="0.01" min="0"
                          defaultValue={item.price ?? ""}
                          placeholder="$"
                          onBlur={(e)=>{ 
                            const v = parseFloat(e.target.value);
                            if(!isNaN(v)) { updateGroceryItem(item.id, { price: v }); refresh(); }
                          }}
                          className="w-20 text-xs border border-gray-200 rounded px-2 py-1"
                        />
                      ) : item.price ? (
                        <span className="text-[11px] text-amber-600">${(item.price * item.amount).toFixed(2)}</span>
                      ) : null}
                      {item.recipeId && <span className="text-[10px] text-orange-300">recipe</span>}
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="ml-2 p-1 text-gray-300 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-orange-200 bg-white p-12">
            <ShoppingCart className="mb-3 h-10 w-10 text-orange-300" />
            <p className="text-sm font-medium text-gray-900">Your grocery list is empty</p>
            <p className="text-xs text-gray-400 mt-1">Add items manually or generate from your meal plan</p>
          </div>
        )}
      </div>
    </div>
  );
}
