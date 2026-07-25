import React, { useState } from "react";
import { Copy, Check, Radio, Globe, Server, Wifi } from "lucide-react";

export default function ConnectionInfoCard({ config }) {
  const [copied, setCopied] = useState(null);

  const copy = (field, value) => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(field);
    setTimeout(() => setCopied(null), 2000);
  };

  const streamUrl =
    config?.stream_url ||
    (config?.shoutcast_ip
      ? `http://${config.shoutcast_ip}:${config.shoutcast_port || "8000"}${
          config.mountpoint ? "/" + config.mountpoint : ""
        }`
      : null);

  const fields = [
    { key: "url", label: "URL do Stream", value: streamUrl, icon: Globe },
    {
      key: "ip",
      label: "IP do Servidor",
      value: config?.shoutcast_ip,
      icon: Server,
    },
    {
      key: "port",
      label: "Porta",
      value: config?.shoutcast_port,
      icon: Wifi,
    },
    {
      key: "mount",
      label: "Mountpoint",
      value: config?.mountpoint || "—",
      icon: Radio,
    },
  ];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-2">
        <Radio className="h-4 w-4 text-cyan-400" />
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          Informações de Transmissão
        </h2>
      </div>
      {config?.shoutcast_ip || config?.stream_url ? (
        <div className="space-y-2">
          {fields.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.key}
                className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-[#0d0d14] px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 flex-shrink-0 text-slate-500" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">
                      {f.label}
                    </p>
                    <p className="truncate font-mono text-sm text-slate-200">
                      {f.value || "—"}
                    </p>
                  </div>
                </div>
                {f.value && f.value !== "—" && (
                  <button
                    onClick={() => copy(f.key, f.value)}
                    className="flex-shrink-0 rounded p-1.5 text-slate-400 hover:bg-white/5 hover:text-cyan-400"
                  >
                    {copied === f.key ? (
                      <Check className="h-3.5 w-3.5 text-green-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            );
          })}
          <p className="pt-1 text-xs text-slate-500">
            Compartilhe a URL com ouvintes ou use os dados para configurar
            players externos.
          </p>
        </div>
      ) : (
        <div className="py-4 text-center">
          <Server className="mx-auto mb-2 h-8 w-8 text-slate-600" />
          <p className="text-xs text-slate-500">
            Servidor não configurado. Defina os dados em Configurações.
          </p>
        </div>
      )}
    </div>
  );
}