import React, { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Radio,
  LayoutDashboard,
  CalendarDays,
  Mic2,
  Settings,
  Disc3,
  Users,
  LogOut,
  ArrowLeft,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ShoutcastProvider } from "@/lib/ShoutcastContext";
import FloatingPlayer from "@/components/FloatingPlayer";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/programacao", label: "Grade de Programação", icon: CalendarDays },
  { to: "/admin/locutores", label: "Locutores", icon: Users },
  { to: "/admin/pedidos", label: "Pedidos Musicais", icon: Mic2 },
  { to: "/admin/autodj", label: "Auto DJ", icon: Disc3 },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (item) => {
    if (item.end) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  const handleLogout = () => {
    logout();
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b border-white/5 px-6">
        <div className="relative">
          <div className="absolute inset-0 bg-cyan-400 blur-md opacity-50" />
          <Radio className="relative h-6 w-6 text-cyan-400" />
        </div>
        <span className="text-lg font-bold tracking-tight">
          Music<span className="text-cyan-400">Mix</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 p-4">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Painel Admin
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-cyan-400/10 text-cyan-400"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/5 p-4 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Site
        </Link>
        <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
          <div className="h-8 w-8 rounded-full bg-cyan-400/20 flex items-center justify-center text-cyan-400 text-xs font-bold">
            {(user?.email || "A")[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">
              {user?.email || "Admin"}
            </p>
            <p className="text-xs text-slate-500">Administrador</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-red-400/10 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>
    </div>
  );

  return (
    <ShoutcastProvider>
    <div className="min-h-screen bg-[#0a0a0f] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-white/5 bg-[#0d0d14] lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-white/5 bg-[#0d0d14]">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 text-slate-400 hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="lg:pl-64">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/5 bg-[#0a0a0f]/80 px-4 backdrop-blur-xl lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="text-slate-400 hover:text-slate-100"
          >
            <Menu className="h-6 w-6" />
          </button>
          <span className="text-lg font-bold">
            Music<span className="text-cyan-400">Mix</span>
          </span>
          <div className="w-6" />
        </header>

        <main className="p-4 sm:p-6 lg:p-8 pb-28">
          <Outlet />
        </main>
      </div>
      <FloatingPlayer />
    </div>
    </ShoutcastProvider>
  );
}