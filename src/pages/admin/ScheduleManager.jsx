const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Clock,
  Mic2,
  CalendarDays,
  Loader2,
} from "lucide-react";

const DAYS = [
  { key: "segunda", label: "Segunda" },
  { key: "terca", label: "Terça" },
  { key: "quarta", label: "Quarta" },
  { key: "quinta", label: "Quinta" },
  { key: "sexta", label: "Sexta" },
  { key: "sabado", label: "Sábado" },
  { key: "domingo", label: "Domingo" },
];

const EMPTY = {
  program_name: "",
  host_name: "",
  description: "",
  day_of_week: "segunda",
  start_time: "",
  end_time: "",
  color: "#00d4ff",
};

export default function ScheduleManager() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    db.entities.Schedule
      .list()
      .then((data) => setPrograms(data || []))
      .catch(() => setPrograms([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setForm(EMPTY);
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (program) => {
    setForm({ ...EMPTY, ...program });
    setEditing(program);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await db.entities.Schedule.update(editing.id, form);
      } else {
        await db.entities.Schedule.create(form);
      }
      setShowForm(false);
      load();
    } catch (err) {
      // error bubbles
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (program) => {
    if (!confirm(`Remover "${program.program_name}" da grade?`)) return;
    await db.entities.Schedule.delete(program.id);
    load();
  };

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#0d0d14] px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Grade de Programação</h1>
          <p className="text-sm text-slate-400 mt-1">
            Gerencie os programas e horários da semana
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-[#0a0a0f] transition-transform hover:scale-105"
        >
          <Plus className="h-4 w-4" />
          Novo Programa
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/5 bg-[#14141c] overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
          </div>
        ) : programs.length === 0 ? (
          <div className="py-16 text-center">
            <CalendarDays className="mx-auto h-12 w-12 text-slate-600 mb-3" />
            <p className="text-slate-400">Nenhum programa cadastrado.</p>
            <button
              onClick={openNew}
              className="mt-4 text-sm font-medium text-cyan-400 hover:text-cyan-300"
            >
              + Adicionar primeiro programa
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 font-semibold">Programa</th>
                  <th className="px-4 py-3 font-semibold">Locutor</th>
                  <th className="px-4 py-3 font-semibold">Dia</th>
                  <th className="px-4 py-3 font-semibold">Horário</th>
                  <th className="px-4 py-3 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {programs.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="h-8 w-1 rounded-full"
                          style={{ backgroundColor: p.color || "#00d4ff" }}
                        />
                        <div>
                          <p className="font-medium text-slate-100">
                            {p.program_name}
                          </p>
                          {p.description && (
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {p.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{p.host_name}</td>
                    <td className="px-4 py-3 text-slate-300 capitalize">
                      {DAYS.find((d) => d.key === p.day_of_week)?.label ||
                        p.day_of_week}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {p.start_time} — {p.end_time}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(p)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-cyan-400 transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowForm(false)}
          />
          <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#14141c] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">
                {editing ? "Editar Programa" : "Novo Programa"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Nome do Programa *
                </label>
                <input
                  type="text"
                  required
                  value={form.program_name}
                  onChange={(e) =>
                    setForm({ ...form, program_name: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Ex: Morning Beats"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Locutor *
                </label>
                <input
                  type="text"
                  required
                  value={form.host_name}
                  onChange={(e) => setForm({ ...form, host_name: e.target.value })}
                  className={inputClass}
                  placeholder="Ex: DJ João"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    Dia *
                  </label>
                  <select
                    required
                    value={form.day_of_week}
                    onChange={(e) =>
                      setForm({ ...form, day_of_week: e.target.value })
                    }
                    className={inputClass}
                  >
                    {DAYS.map((d) => (
                      <option key={d.key} value={d.key}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    Cor
                  </label>
                  <input
                    type="color"
                    value={form.color || "#00d4ff"}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="h-[42px] w-full rounded-lg border border-white/10 bg-[#0d0d14] cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    Início *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.start_time || ""}
                    onChange={(e) =>
                      setForm({ ...form, start_time: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    Término *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.end_time || ""}
                    onChange={(e) =>
                      setForm({ ...form, end_time: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Descrição
                </label>
                <textarea
                  value={form.description || ""}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={2}
                  className={inputClass + " resize-none"}
                  placeholder="Descrição do programa..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-bold text-slate-300 hover:bg-white/10"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-[#0a0a0f] hover:scale-[1.02] transition-transform disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Mic2 className="h-4 w-4" />
                  )}
                  {editing ? "Salvar" : "Criar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}