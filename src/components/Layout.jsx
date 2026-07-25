import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Radio, Mic2, CalendarDays, LayoutDashboard, Home, LogIn } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import FloatingPlayer from "@/components/FloatingPlayer";
import { ShoutcastProvider } from "@/lib/ShoutcastContext";

const navItems = [
  { to: "/", label: "Início", icon: Home },
  { to: "/programacao", label: "Programação", icon: CalendarDays },
  { to: "/pedidos", label: "Pedidos", icon: Mic2 },
];

export default function Layout() {
  const { user } = useAuth();
  const location = useLocation();
  const isAdmin = user?.role === "admin";

  return (
    <ShoutcastProvider>
      <div className="min-h-screen bg-[#0a0a0f] text-slate-100 flex flex-col">
        {/* Navbar */}
        <header className="sticky top-0 z-40 border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="relative">
                  <div className="absolute inset-0 bg-cyan-400 blur-md opacity-50 group-hover:opacity-75 transition-opacity" />
                  <Radio className="relative h-6 w-6 text-cyan-400" />
                </div>
                <span className="text-xl font-bold tracking-tight">
                  Music<span className="text-cyan-400">Mix</span>
                </span>
              </Link>

              <nav className="flex items-center gap-1 sm:gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? "bg-cyan-400/10 text-cyan-400"
                          : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="hidden sm:inline">{item.label}</span>
                    </Link>
                  );
                })}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 hover:text-slate-100 hover:bg-white/5"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="hidden sm:inline">Painel</span>
                  </Link>
                )}
                {!user && (
                  <Link
                    to="/login"
                    className="flex items-center gap-2 rounded-lg bg-cyan-400/10 px-3 py-2 text-sm font-medium text-cyan-400 hover:bg-cyan-400/20"
                  >
                    <LogIn className="h-4 w-4" />
                    <span className="hidden sm:inline">Entrar</span>
                  </Link>
                )}
              </nav>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 pb-24">
          <Outlet />
        </main>

        {/* Floating Player */}
        <FloatingPlayer />
      </div>
    </ShoutcastProvider>
  );
}