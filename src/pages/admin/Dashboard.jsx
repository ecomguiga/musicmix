const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Mic2,
  Clock,
  Radio,
  TrendingUp,
  ArrowRight,
  Crown,
  Wifi,
  Server,
  BarChart3,
  Globe,
} from "lucide-react";

import { fetchShoutcastStats, parseSongTitle } from "@/lib/shoutcast";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import ListenerMap from "@/components/ListenerMap";
import EqualizerBars from "@/components/EqualizerBars";
import ConnectionInfoCard from "@/components/ConnectionInfoCard";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [config, setConfig] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [totalRequests, setTotalRequests] = useState(0);
  const [totalPrograms, setTotalPrograms] = useState(0);
  const [recentRequests, setRecentRequests] = useState([]);
  const [audienceHistory, setAudienceHistory] = useState([]);
  const [peakListeners, setPeakListeners] = useState(0);
  const [loading, setLoading] = useState(true);
  const lastLogRef = useRef(0);

  useEffect(() => {
    db.entities.StationConfig.list().then((c) => {
      if (c && c.length > 0) setConfig(c[0]);
    });
    db.entities.MusicRequest
      .filter({ status: "pendente" })
      .then((r) => setPendingCount(r.length));
    db.entities.MusicRequest
      .list("-created_date", 6)
      .then((r) => {
        setTotalRequests(r.length);
        setRecentRequests(r || []);
      })
      .finally(() => setLoading(false));
    db.entities.Schedule.list().then((p) => setTotalPrograms(p.length));
    db.entities.AudienceLog.list("-created_date", 50).then((logs) => {
      const sorted = [...(logs || [])].reverse();
      setAudienceHistory(sorted);
      const peak = Math.max(0, ...(logs || []).map((l) => l.listener_count || 0));
      setPeakListeners(peak);
    });
  }, []);

  useEffect(() => {
    if (!config?.shoutcast_ip) return;
    let active = true;
    const poll = async () => {
      const s = await fetchShoutcastStats(config);
      if (active && s) {
        setStats(s);
        const now = Date.now();
        if (now - lastLogRef.current > 120000) {
          lastLogRef.current = now;
          try {
            await db.entities.AudienceLog.create({
              listener_count: s.currentListeners || 0,
              is_live: s.isLive,
            });
            setAudienceHistory((prev) =>
              [
                ...prev,
                {
                  listener_count: s.currentListeners || 0,
                  created_date: new Date().toISOString(),
                },
              ].slice(-50)
            );
            setPeakListeners((prev) => Math.max(prev, s.currentListeners || 0));
          } catch {
            // ignore
          }
        }
      }
    };
    poll();
    const interval = setInterval(poll, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [config]);

  const { artist, title } = parseSongTitle(stats?.currentSong);

  const chartData = audienceHistory.map((log) => ({
    time: log.created_date
      ? new Date(log.created_date).toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "",
    ouvintes: log.listener_count || 0,
  }));

  // Hourly distribution for bar chart
  const hourlyData = Array.from({ length: 24 }, (_, h) => ({
    hour: h < 10 ? `0${h}h` : `${h}h`,
    ouvintes: 0,
  }));
  audienceHistory.forEach((log) => {
    if (log.created_date) {
      const h = new Date(log.created_date).getHours();
      hourlyData[h].ouvintes = Math.max(
        hourlyData[h].ouvintes,
        log.listener_count || 0
      );
    }
  });

  const bandwidth = stats?.bitrate
    ? ((stats.bitrate * (stats.currentListeners || 0)) / 1000).toFixed(1)
    : null;
  const serverOnline = stats?.isLive === true;
  const serverStatus = stats
    ? stats.isLive
      ? "Online"
      : "Offline"
    : config?.shoutcast_ip
    ? "Conectando"
    : "Não Config.";

  const statCards = [
    {
      label: "Ouvintes Conectados",
      value: stats?.currentListeners ?? "—",
      icon: Users,
      color: "text-cyan-400",
      bg: "bg-cyan-400/10",
    },
    {
      label: "Pico de Audiência",
      value: peakListeners,
      icon: Crown,
      color: "text-amber-400",
      bg: "bg-amber-400/10",
    },
    {
      label: "Largura de Banda",
      value: bandwidth ? `${bandwidth} Mbps` : "—",
      icon: Wifi,
      color: "text-indigo-400",
      bg: "bg-indigo-400/10",
    },
    {
      label: "Status do Servidor",
      value: serverStatus,
      icon: Server,
      color: serverOnline
        ? "text-green-400"
        : stats
        ? "text-red-400"
        : "text-slate-400",
      bg: serverOnline
        ? "bg-green-400/10"
        : stats
        ? "bg-red-400/10"
        : "bg-slate-400/10",
    },
    {
      label: "Pedidos Pendentes",
      value: pendingCount,
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-400/10",
    },
    {
      label: "Total de Pedidos",
      value: totalRequests,
      icon: Mic2,
      color: "text-indigo-400",
      bg: "bg-indigo-400/10",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-400 mt-1">
          Monitoramento em tempo real da estação
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5 hover:bg-white/[0.05] transition-colors"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.bg}`}
              >
                <Icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <p className="mt-4 text-3xl font-bold tabular-nums">{card.value}</p>
              <p className="mt-1 text-sm text-slate-400">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Listener Map */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Distribuição de Ouvintes
          </h2>
          <span className="ml-auto flex items-center gap-1.5 text-sm text-slate-400">
            <Users className="h-4 w-4 text-cyan-400" />
            {stats?.currentListeners ?? 0} conectados
          </span>
        </div>
        <ListenerMap listenerCount={stats?.currentListeners || 0} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Line chart */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Audiência em Tempo Real
            </h2>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "#0d0d14",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#f1f5f9",
                  }}
                  labelStyle={{ color: "#94a3b8" }}
                />
                <Line type="monotone" dataKey="ouvintes" stroke="#00d4ff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-16 text-center text-sm text-slate-500">
              Sem dados de audiência ainda. Os dados são coletados enquanto o
              painel está aberto.
            </p>
          )}
        </div>

        {/* Bar chart */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Pico por Horário
            </h2>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="hour" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} interval={2} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: "#0d0d14",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  color: "#f1f5f9",
                }}
                labelStyle={{ color: "#94a3b8" }}
                cursor={{ fill: "rgba(0,212,255,0.05)" }}
              />
              <Bar dataKey="ouvintes" fill="#00d4ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Now Playing */}
        <div className="lg:col-span-1 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent backdrop-blur-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Radio className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Transmitindo
            </h2>
          </div>
          {stats ? (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <EqualizerBars active={stats.isLive} bars={4} height={16} barWidth={2} />
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                    stats.isLive
                      ? "bg-red-500/20 text-red-400"
                      : "bg-slate-500/20 text-slate-400"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      stats.isLive ? "bg-red-500 animate-pulse" : "bg-slate-500"
                    }`}
                  />
                  {stats.isLive ? "Ao Vivo" : "Offline"}
                </span>
              </div>
              <p className="text-lg font-bold text-slate-100 truncate">{title}</p>
              {artist && (
                <p className="text-sm text-slate-400 truncate">{artist}</p>
              )}
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
                <Users className="h-4 w-4 text-cyan-400" />
                <span>{stats.currentListeners} ouvintes</span>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500">
                {config?.shoutcast_ip
                  ? "Conectando ao servidor..."
                  : "Configure o servidor Shoutcast nas Configurações"}
              </p>
              {!config?.shoutcast_ip && (
                <Link
                  to="/admin/configuracoes"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Configurar <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Connection Info */}
        <ConnectionInfoCard config={config} />

        {/* Recent Requests */}
        <div className="lg:col-span-1 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Pedidos Recentes
              </h2>
            </div>
            <Link
              to="/admin/pedidos"
              className="text-sm font-medium text-cyan-400 hover:text-cyan-300"
            >
              Ver todos
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="h-6 w-6 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
            </div>
          ) : recentRequests.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Nenhum pedido recebido ainda.
            </p>
          ) : (
            <div className="space-y-2">
              {recentRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-100 truncate">
                      {req.song_name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {req.listener_name}
                      {req.artist_name ? ` — ${req.artist_name}` : ""}
                    </p>
                  </div>
                  <span
                    className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      req.status === "tocado"
                        ? "bg-green-500/20 text-green-400"
                        : req.status === "ignorado"
                        ? "bg-slate-500/20 text-slate-400"
                        : "bg-amber-400/20 text-amber-400"
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}