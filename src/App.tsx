import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/Layout";
import Recipes from "@/pages/Recipes";
import MealPlan from "@/pages/MealPlan";
import GroceryList from "@/pages/GroceryList";
import Favorites from "@/pages/Favorites";
import Pantry from "@/pages/Pantry";
import CookMode from "@/pages/CookMode";
import Analytics from "@/pages/Analytics";
import { seedIfEmpty } from "@/store/db";

export default function App() {
  useEffect(() => {
    seedIfEmpty();
  }, []);

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Recipes />} />
          <Route path="/meal-plan" element={<MealPlan />} />
          <Route path="/pantry" element={<Pantry />} />
          <Route path="/grocery-list" element={<GroceryList />} />
          <Route path="/cook" element={<CookMode />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
