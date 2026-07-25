const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import {
  Mic2,
  Check,
  X,
  Trash2,
  Clock,
  MessageSquare,
  Filter,
  Music2,
} from "lucide-react";

const STATUS_CONFIG = {
  pendente: { label: "Pendente", cls: "bg-amber-400/20 text-amber-400" },
  tocado: { label: "Tocado", cls: "bg-green-500/20 text-green-400" },
  ignorado: { label: "Ignorado", cls: "bg-slate-500/20 text-slate-400" },
};

export default function RequestsManager() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = () => {
    setLoading(true);
    const fetcher =
      filter === "all"
        ? db.entities.MusicRequest.list("-created_date", 200)
        : db.entities.MusicRequest.filter({ status: filter }, "-created_date", 200);
    fetcher
      .then((data) => setRequests(data || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filter]);

  const updateStatus = async (req, status) => {
    await db.entities.MusicRequest.update(req.id, { status });
    load();
  };

  const handleDelete = async (req) => {
    if (!confirm(`Excluir o pedido de "${req.listener_name}"?`)) return;
    await db.entities.MusicRequest.delete(req.id);
    load();
  };

  const filterTabs = [
    { key: "all", label: "Todos" },
    { key: "pendente", label: "Pendentes" },
    { key: "tocado", label: "Tocados" },
    { key: "ignorado", label: "Ignorados" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pedidos Musicais</h1>
        <p className="text-sm text-slate-400 mt-1">
          Liste e modere os pedidos enviados pelos ouvintes
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-4 w-4 text-slate-500" />
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === tab.key
                ? "bg-cyan-400/10 text-cyan-400"
                : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="rounded-2xl border border-white/5 bg-[#14141c] overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
          </div>
        ) : requests.length === 0 ? (
          <div className="py-16 text-center">
            <Music2 className="mx-auto h-12 w-12 text-slate-600 mb-3" />
            <p className="text-slate-400">Nenhum pedido encontrado.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {requests.map((req) => {
              const sc = STATUS_CONFIG[req.status] || STATUS_CONFIG.pendente;
              return (
                <div key={req.id} className="p-4 hover:bg-white/[0.02]">
                  <div className="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-slate-100">
                          {req.song_name}
                        </p>
                        {req.artist_name && (
                          <span className="text-sm text-slate-400">
                            — {req.artist_name}
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${sc.cls}`}
                        >
                          {sc.label}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Mic2 className="h-3 w-3" />
                          {req.listener_name}
                        </span>
                        {req.created_date && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(req.created_date).toLocaleString("pt-BR", {
                              day: "2-digit",
                              month: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        )}
                      </div>

                      {req.message && (
                        <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-white/5 p-2.5 text-sm text-slate-400">
                          <MessageSquare className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                          <p>{req.message}</p>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-shrink-0 items-center gap-1.5">
                      {req.status !== "tocado" && (
                        <button
                          onClick={() => updateStatus(req, "tocado")}
                          title="Marcar como tocado"
                          className="rounded-lg p-2 text-slate-400 hover:bg-green-500/10 hover:text-green-400 transition-colors"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      )}
                      {req.status !== "ignorado" && (
                        <button
                          onClick={() => updateStatus(req, "ignorado")}
                          title="Ignorar"
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-500/10 hover:text-slate-300 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                      {req.status !== "pendente" && (
                        <button
                          onClick={() => updateStatus(req, "pendente")}
                          title="Reabrir"
                          className="rounded-lg p-2 text-slate-400 hover:bg-amber-400/10 hover:text-amber-400 transition-colors"
                        >
                          <Clock className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(req)}
                        title="Excluir"
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}