import React from "react";
import { Link } from "react-router-dom";
import { Mic2, ArrowRight, CalendarDays, Radio } from "lucide-react";
import NowPlaying from "@/components/NowPlaying";
import ScheduleGrid from "@/components/ScheduleGrid";
import { useShoutcast } from "@/lib/ShoutcastContext";

export default function Home() {
  const { config } = useShoutcast();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-2xl p-8 sm:p-12">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-1 text-xs font-semibold text-cyan-400 mb-4">
            <Radio className="h-3 w-3" />
            Rádio Online
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {config?.station_name || "MusicMix"}
          </h1>
          <p className="mt-4 text-lg text-slate-400 sm:text-xl">
            {config?.slogan || "A melhor música está aqui"}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/pedidos"
              className="group flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-[#0a0a0f] transition-transform hover:scale-105"
            >
              <Mic2 className="h-4 w-4" />
              Fazer um Pedido
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/programacao"
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-bold text-slate-200 transition-colors hover:bg-white/10"
            >
              <CalendarDays className="h-4 w-4" />
              Ver Programação
            </Link>
          </div>
        </div>
      </section>

      {/* Now Playing */}
      <section>
        <NowPlaying />
      </section>

      {/* Schedule Preview */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Grade de Programação</h2>
            <p className="text-sm text-slate-400 mt-1">
              Confira a programação da semana
            </p>
          </div>
          <Link
            to="/programacao"
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-cyan-400 hover:text-cyan-300"
          >
            Ver tudo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ScheduleGrid compact />
      </section>
    </div>
  );
}