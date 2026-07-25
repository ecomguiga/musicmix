const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import { Mic2, Music2, MessageSquare, Clock } from "lucide-react";

import MusicRequestForm from "@/components/MusicRequestForm";
import { useShoutcast } from "@/lib/ShoutcastContext";

export default function MusicRequests() {
  const { config } = useShoutcast();
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRecent = () => {
    db.entities.MusicRequest
      .list("-created_date", 10)
      .then((data) => setRecent(data || []))
      .catch(() => setRecent([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRecent();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10">
          <Mic2 className="h-6 w-6 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Pedidos Musicais</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Envie sua música e recado para tocar no ar
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Form */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-white/5 bg-[#14141c] p-6 sm:p-8">
            <h2 className="text-lg font-bold mb-6">Faça seu pedido</h2>
            <MusicRequestForm onSubmitted={loadRecent} />
          </div>
        </div>

        {/* Recent Requests */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-white/5 bg-[#14141c] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Music2 className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Pedidos Recentes
              </h2>
            </div>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="h-6 w-6 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
              </div>
            ) : recent.length === 0 ? (
              <div className="text-center py-8">
                <Music2 className="mx-auto h-10 w-10 text-slate-600 mb-3" />
                <p className="text-sm text-slate-500">
                  Nenhum pedido ainda. Seja o primeiro!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recent.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-white/5 bg-[#0d0d14] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-100 truncate">
                          {req.song_name}
                        </p>
                        {req.artist_name && (
                          <p className="text-xs text-slate-400 truncate">
                            {req.artist_name}
                          </p>
                        )}
                      </div>
                      <span
                        className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          req.status === "tocado"
                            ? "bg-green-500/20 text-green-400"
                            : req.status === "ignorado"
                            ? "bg-slate-500/20 text-slate-400"
                            : "bg-cyan-400/20 text-cyan-400"
                        }`}
                      >
                        {req.status === "tocado"
                          ? "Tocado"
                          : req.status === "ignorado"
                          ? "Ignorado"
                          : "Pendente"}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Mic2 className="h-3 w-3" />
                        {req.listener_name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {req.created_date
                          ? new Date(req.created_date).toLocaleString("pt-BR", {
                              day: "2-digit",
                              month: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </span>
                    </div>
                    {req.message && (
                      <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-white/5 p-2 text-xs text-slate-400">
                        <MessageSquare className="h-3 w-3 mt-0.5 flex-shrink-0" />
                        <p className="line-clamp-2">{req.message}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}