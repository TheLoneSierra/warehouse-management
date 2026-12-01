
import { useLocation } from "react-router-dom";
import { Bell, CircleHelp } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const titles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/warehouse": "Warehouse Floor",
  "/shuttle": "Shuttle Status",
  "/users": "User Management",
};

export default function Header() {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
      <div>
        <h2 className="text-lg font-bold text-slate-800">
          {titles[location.pathname] || "WarehouseOS"}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Warehouse Management System
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          aria-label="Help"
          className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 sm:block"
        >
          <CircleHelp size={19} />
        </button>

        <button
          aria-label="Notifications"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={19} />
        </button>

        <div className="hidden items-center gap-2 border-l border-slate-200 pl-4 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-sm font-medium text-slate-700">
            {user?.username}
          </span>
        </div>
      </div>
    </header>
  );
}
