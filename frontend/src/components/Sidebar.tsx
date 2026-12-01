
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Warehouse,
  Truck,
  Users,
  LogOut,
  Boxes,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user, logout } = useAuth();

  const links = [
    {
      to: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      roles: ["ADMIN", "AUDITOR"],
    },
    {
      to: "/warehouse",
      label: "Warehouse",
      icon: Warehouse,
      roles: ["ADMIN", "AUDITOR", "TECHNICIAN"],
    },
    {
      to: "/shuttle",
      label: "Shuttle",
      icon: Truck,
      roles: ["ADMIN", "AUDITOR", "TECHNICIAN"],
    },
    {
      to: "/users",
      label: "User Management",
      icon: Users,
      roles: ["ADMIN"],
    },
  ];

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-slate-950 text-slate-200">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-slate-800 px-6 py-7">
        <div className="rounded-xl bg-blue-600 p-2">
          <Boxes size={23} className="text-white" />
        </div>

        <span className="text-xl font-bold tracking-tight text-white">
          Warehouse<span className="text-blue-400">OS</span>
        </span>
      </div>

      {/* Navigation */}
      <div className="px-4 pt-8">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {links
            .filter((link) => user && link.roles.includes(user.role))
            .map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-950/40"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  {link.label}
                </NavLink>
              );
            })}
        </nav>
      </div>

      {/* User profile */}
      <div className="mt-auto border-t border-slate-800 p-4">
        <div className="mb-4 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
            {user?.username.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.username}
            </p>
            <p className="text-xs text-slate-400">{user?.role}</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
