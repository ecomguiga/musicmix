import React from "react";
import { CalendarDays } from "lucide-react";
import ScheduleGrid from "@/components/ScheduleGrid";

export default function Programacao() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10">
          <CalendarDays className="h-6 w-6 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Grade de Programação</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Programas e locutores da semana inteira
          </p>
        </div>
      </div>

      <ScheduleGrid />
    </div>
  );
}