import { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import type { Recipe, Ingredient } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: Omit<Recipe, "id" | "createdAt">) => void;
  editRecipe?: Recipe | null;
}

const CUISINES = ["Italian", "American", "Thai", "Mexican", "Indian", "Chinese", "Japanese", "Mediterranean", "French", "Korean", "Greek", "Middle Eastern"];
const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export default function RecipeForm({ open, onClose, onSave, editRecipe }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [prepTime, setPrepTime] = useState("15");
  const [cookTime, setCookTime] = useState("20");
  const [servings, setServings] = useState("4");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [cuisine, setCuisine] = useState("Italian");
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: "", amount: 0, unit: "" }]);
  const [instructions, setInstructions] = useState<string[]>([""]);
  const [tags, setTags] = useState<string>("");
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    if (editRecipe) {
      setTitle(editRecipe.title);
      setDescription(editRecipe.description);
      setPrepTime(String(editRecipe.prepTime));
      setCookTime(String(editRecipe.cookTime));
      setServings(String(editRecipe.servings));
      setDifficulty(editRecipe.difficulty);
      setCuisine(editRecipe.cuisine);
      setIngredients(editRecipe.ingredients.length > 0 ? editRecipe.ingredients : [{ name: "", amount: 0, unit: "" }]);
      setInstructions(editRecipe.instructions.length > 0 ? editRecipe.instructions : [""]);
      setTags(editRecipe.tags.join(", "));
      setFavorite(editRecipe.favorite);
    } else {
      setTitle("");
      setDescription("");
      setPrepTime("15");
      setCookTime("20");
      setServings("4");
      setDifficulty("medium");
      setCuisine("Italian");
      setIngredients([{ name: "", amount: 0, unit: "" }]);
      setInstructions([""]);
      setTags("");
      setFavorite(false);
    }
  }, [editRecipe, open]);

  const handleIngredientChange = (idx: number, field: keyof Ingredient, value: string | number) => {
    const updated = [...ingredients];
    (updated[idx] as any)[field] = value;
    setIngredients(updated);
  };

  const addIngredient = () => {
    setIngredients([...ingredients, { name: "", amount: 0, unit: "" }]);
  };

  const removeIngredient = (idx: number) => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter((_, i) => i !== idx));
    }
  };

  const handleInstructionChange = (idx: number, value: string) => {
    const updated = [...instructions];
    updated[idx] = value;
    setInstructions(updated);
  };

  const addInstruction = () => {
    setInstructions([...instructions, ""]);
  };

  const removeInstruction = (idx: number) => {
    if (instructions.length > 1) {
      setInstructions(instructions.filter((_, i) => i !== idx));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanIngredients = ingredients.filter((i) => i.name.trim() !== "");
    const cleanInstructions = instructions.filter((i) => i.trim() !== "");
    const tagList = tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    onSave({
      title,
      description,
      image: "",
      prepTime: parseInt(prepTime) || 0,
      cookTime: parseInt(cookTime) || 0,
      servings: parseInt(servings) || 1,
      difficulty,
      cuisine,
      ingredients: cleanIngredients,
      instructions: cleanInstructions,
      tags: tagList,
      favorite,
    });
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 backdrop-blur-sm pt-4 pb-8">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl mx-4">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {editRecipe ? "Edit Recipe" : "New Recipe"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title & Description */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                placeholder="Recipe name"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                placeholder="Brief description..."
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Prep Time (min)</label>
              <input
                type="number"
                min="0"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Cook Time (min)</label>
              <input
                type="number"
                min="0"
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Servings</label>
              <input
                type="number"
                min="1"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Cuisine</label>
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                {CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as "easy" | "medium" | "hard")}
                className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                placeholder="e.g. dinner, spicy, healthy"
              />
            </div>
            <div className="flex items-center sm:col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={favorite}
                  onChange={(e) => setFavorite(e.target.checked)}
                  className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                />
                <span className="text-sm text-gray-700">Mark as favorite</span>
              </label>
            </div>
          </div>

          {/* Ingredients */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">Ingredients</label>
              <button type="button" onClick={addIngredient} className="flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700">
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            <div className="space-y-2">
              {ingredients.map((ing, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={ing.name}
                    onChange={(e) => handleIngredientChange(i, "name", e.target.value)}
                    placeholder="Ingredient name"
                    className="flex-1 rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={ing.amount || ""}
                    onChange={(e) => handleIngredientChange(i, "amount", parseFloat(e.target.value) || 0)}
                    placeholder="Qty"
                    className="w-20 rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  <input
                    type="text"
                    value={ing.unit}
                    onChange={(e) => handleIngredientChange(i, "unit", e.target.value)}
                    placeholder="Unit"
                    className="w-20 rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  <button type="button" onClick={() => removeIngredient(i)} className="p-2 text-gray-400 hover:text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">Instructions</label>
              <button type="button" onClick={addInstruction} className="flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700">
                <Plus className="h-3 w-3" /> Add step
              </button>
            </div>
            <div className="space-y-2">
              {instructions.map((inst, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <span className="mt-2.5 text-sm font-medium text-gray-400 w-6">#{i + 1}</span>
                  <textarea
                    value={inst}
                    onChange={(e) => handleInstructionChange(i, e.target.value)}
                    rows={2}
                    placeholder={`Step ${i + 1}...`}
                    className="flex-1 rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  <button type="button" onClick={() => removeInstruction(i)} className="p-2 mt-1 text-gray-400 hover:text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" className="flex-1 rounded-lg bg-gradient-to-r from-orange-500 to-rose-600 py-2.5 text-sm font-medium text-white hover:from-orange-600 hover:to-rose-700 transition-all shadow-sm">
              {editRecipe ? "Update Recipe" : "Add Recipe"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
