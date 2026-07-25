const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import { CalendarDays, Clock, Mic2 } from "lucide-react";

const DAYS = [
  { key: "segunda", label: "Segunda" },
  { key: "terca", label: "Terça" },
  { key: "quarta", label: "Quarta" },
  { key: "quinta", label: "Quinta" },
  { key: "sexta", label: "Sexta" },
  { key: "sabado", label: "Sábado" },
  { key: "domingo", label: "Domingo" },
];

export default function ScheduleGrid({ compact = false }) {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.entities.Schedule
      .list()
      .then((data) => {
        setPrograms(data || []);
      })
      .catch(() => setPrograms([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    );
  }

  const today = new Date().getDay();
  const todayKey = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"][today];

  if (programs.length === 0) {
    return (
      <div className="rounded-2xl border border-white/5 bg-[#14141c] p-12 text-center">
        <CalendarDays className="mx-auto h-12 w-12 text-slate-600" />
        <p className="mt-4 text-slate-400">Nenhum programa cadastrado na grade ainda.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {DAYS.map((day) => {
        const dayPrograms = programs
          .filter((p) => p.day_of_week === day.key)
          .sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));
        if (dayPrograms.length === 0 && compact) return null;

        const isToday = day.key === todayKey;

        return (
          <div
            key={day.key}
            className={`rounded-2xl border bg-[#14141c] p-5 ${
              isToday ? "border-cyan-400/40 ring-1 ring-cyan-400/20" : "border-white/5"
            }`}
          >
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {day.label}
              </h3>
              {isToday && (
                <span className="rounded-full bg-cyan-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Hoje
                </span>
              )}
            </div>

            {dayPrograms.length === 0 ? (
              <p className="text-sm text-slate-500">Sem programação para este dia.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {dayPrograms.map((p) => (
                  <div
                    key={p.id}
                    className="group rounded-xl border border-white/5 bg-[#0d0d14] p-4 transition-colors hover:border-white/10"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="h-10 w-1 rounded-full flex-shrink-0"
                        style={{ backgroundColor: p.color || "#00d4ff" }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-100 truncate">
                          {p.program_name}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                          <Mic2 className="h-3 w-3" />
                          <span className="truncate">{p.host_name}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-cyan-400">
                          <Clock className="h-3 w-3" />
                          <span>
                            {p.start_time} — {p.end_time}
                          </span>
                        </div>
                        {p.description && (
                          <p className="mt-2 text-xs text-slate-500 line-clamp-2">
                            {p.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}