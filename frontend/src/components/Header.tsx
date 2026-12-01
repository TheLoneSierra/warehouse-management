import { useLocation } from "react-router-dom";
import { Bell, CircleHelp, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const titles: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": { title: "Command center", subtitle: "Your warehouse at a glance" },
  "/warehouse": { title: "Warehouse floor", subtitle: "Storage map and inventory operations" },
  "/shuttle": { title: "Shuttle monitor", subtitle: "Live status and operational telemetry" },
  "/users": { title: "Team access", subtitle: "Manage warehouse users and permissions" },
};

export default function Header() {
  const location = useLocation();
  const { user } = useAuth();
  const page = titles[location.pathname] || { title: "WarehouseOS", subtitle: "Warehouse management system" };

  return (
    <header className="sticky top-0 z-20 flex min-h-[82px] items-center justify-between gap-4 border-b border-violet-300/10 bg-[#0b0913]/90 px-5 backdrop-blur-xl sm:px-8">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-white">{page.title}</h2>
        <p className="mt-1 text-xs text-slate-400">{page.subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-violet-300/10 bg-white/[.03] px-3 py-2 text-xs text-slate-500 md:flex">
          <Search size={14} /><span>Warehouse operations</span><span className="ml-3 rounded border border-white/10 px-1.5 py-0.5 text-[10px]">LIVE</span>
        </div>
        <button aria-label="Help" className="hidden rounded-xl border border-violet-300/10 bg-white/[.03] p-2.5 text-slate-400 transition hover:text-violet-200 sm:block"><CircleHelp size={18} /></button>
        <button aria-label="Notifications" className="relative rounded-xl border border-violet-300/10 bg-white/[.03] p-2.5 text-slate-300 transition hover:border-violet-300/30 hover:text-violet-200"><Bell size={18} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,.8)]" /></button>
        <div className="hidden items-center gap-2 border-l border-violet-300/10 pl-4 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,.8)]" />
          <span className="text-sm font-medium text-slate-200">{user?.username}</span>
        </div>
      </div>
    </header>
  );
}