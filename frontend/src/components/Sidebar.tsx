import { NavLink } from "react-router-dom";
import { LayoutDashboard, Warehouse, Truck, Users, LogOut, Boxes, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const links = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN", "AUDITOR"] },
    { to: "/warehouse", label: "Warehouse floor", icon: Warehouse, roles: ["ADMIN", "AUDITOR", "TECHNICIAN"] },
    { to: "/shuttle", label: "Shuttle monitor", icon: Truck, roles: ["ADMIN", "AUDITOR", "TECHNICIAN"] },
    { to: "/users", label: "User management", icon: Users, roles: ["ADMIN"] },
  ];

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-violet-300/10 bg-[#0d0a16] text-slate-200">
      <div className="border-b border-violet-300/10 px-6 py-7">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-violet-400 to-violet-700 p-2.5 shadow-lg shadow-violet-900/40">
            <Boxes size={23} className="text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">Warehouse<span className="text-violet-400">OS</span></span>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[.22em] text-violet-300/60">Operations platform</p>
          </div>
        </div>
      </div>

      <div className="px-4 pt-8">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[.22em] text-slate-500">Workspace</p>
        <nav className="space-y-2">
          {links.filter((link) => user && link.roles.includes(user.role)).map((link) => {
            const Icon = link.icon;
            return (
              <NavLink key={link.to} to={link.to} className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "border-violet-400/25 bg-gradient-to-r from-violet-600/35 to-violet-500/10 text-white shadow-lg shadow-violet-950/30"
                    : "border-transparent text-slate-400 hover:border-violet-400/15 hover:bg-violet-500/10 hover:text-white"
                }`
              }>
                <Icon size={18} className="text-violet-300" />
                {link.label}
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400 opacity-0 transition group-[.active]:opacity-100" />
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mx-5 mt-8 rounded-xl border border-violet-400/15 bg-gradient-to-br from-violet-500/10 to-transparent p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-violet-200"><Sparkles size={14} /> LIVE OPERATIONS</div>
        <p className="text-xs leading-5 text-slate-400">Warehouse data syncs automatically every 5 seconds.</p>
      </div>

      <div className="mt-auto border-t border-violet-300/10 p-4">
        <div className="mb-4 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-300/30 bg-violet-500/20 font-bold text-violet-200">
            {user?.username.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.username}</p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-300">{user?.role}</p>
          </div>
        </div>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300">
          <LogOut size={18} /> Sign out
        </button>
      </div>
    </aside>
  );
}