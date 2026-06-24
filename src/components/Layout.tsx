import { NavLink } from "react-router-dom";
import { UtensilsCrossed, Calendar, ShoppingCart, Heart, Package, BarChart3, ChefHat } from "lucide-react";
import { cn } from "@/utils/cn";

const navItems = [
  { to: "/", label: "Recipes", icon: UtensilsCrossed },
  { to: "/meal-plan", label: "Meal Plan", icon: Calendar },
  { to: "/pantry", label: "Pantry", icon: Package },
  { to: "/grocery-list", label: "Grocery", icon: ShoppingCart },
  { to: "/cook", label: "Cook Mode", icon: ChefHat },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/favorites", label: "Favorites", icon: Heart },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-orange-50 via-white to-rose-50">
      {/* Sidebar */}
      <aside className="hidden w-62 xl:w-64 flex-col border-r border-orange-100 bg-white/80 backdrop-blur-md sm:flex">
        <div className="flex h-16 items-center gap-2 border-b border-orange-100 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-rose-600 shadow-md">
            <UtensilsCrossed className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">RecipeBox</span>
        </div>
        <nav className="flex-1 space-y-1 p-3 xl:p-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-orange-100 text-orange-700"
                    : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                )
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-orange-100 p-4">
          <p className="text-xs text-gray-400">RecipeBox Pro · 2026</p>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-orange-100 bg-white/80 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3 sm:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-rose-600 shadow-md">
              <UtensilsCrossed className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">RecipeBox</span>
          </div>
          <div className="sm:hidden" />
          <div className="flex items-center gap-3">
            <MobileNav />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

function MobileNav() {
  return (
    <nav className="flex gap-1 rounded-lg bg-orange-50 p-1 sm:hidden overflow-x-auto max-w-[260px]">
      {navItems.slice(0,5).map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
              isActive
                ? "bg-white text-orange-700 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )
          }
        >
          <item.icon className="h-3.5 w-3.5" />
        </NavLink>
      ))}
    </nav>
  );
}
