// @ts-nocheck
import React, { useState } from "react";
import { Copy, Check, FolderUp, Eye, EyeOff, Server } from "lucide-react";

export default function FtpInfoCard({ config }) {
  const [copied, setCopied] = useState(null);
  const [showPass, setShowPass] = useState(false);

  const copy = async (field, value) => {
    if (!value || !navigator.clipboard?.writeText) return;

    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      console.warn("Clipboard write failed", err);
    }
  };

  const fields = [
    { key: "host", label: "Host", value: config?.ftp_host },
    { key: "port", label: "Porta", value: config?.ftp_port || "21" },
    { key: "user", label: "Usuário", value: config?.ftp_user },
    {
      key: "pass",
      label: "Senha",
      value: config?.ftp_password,
      secret: true,
    },
    { key: "dir", label: "Diretório", value: config?.ftp_directory || "/media" },
  ];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <FolderUp className="h-4 w-4 text-cyan-400" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          Acesso FTP
        </h3>
      </div>
      {config?.ftp_host ? (
        <>
          <p className="text-xs text-slate-500 mb-3">
            Use um cliente FTP (FileZilla, WinSCP) para enviar músicas em lote
            para o servidor.
          </p>
          <div className="space-y-2">
            {fields.map((f) => (
              <div
                key={f.key}
                className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-[#0d0d14] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    {f.label}
                  </p>
                  <p className="truncate font-mono text-sm text-slate-200">
                    {f.secret && !showPass ? "••••••••" : f.value || "—"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {f.secret && (
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="rounded p-1.5 text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    >
                      {showPass ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => copy(f.key, f.value)}
                    className="rounded p-1.5 text-slate-400 hover:bg-white/5 hover:text-cyan-400"
                  >
                    {copied === f.key ? (
                      <Check className="h-3.5 w-3.5 text-green-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="py-4 text-center">
          <Server className="mx-auto mb-2 h-8 w-8 text-slate-600" />
          <p className="text-xs text-slate-500">
            FTP não configurado. Defina as credenciais em Configurações.
          </p>
        </div>
      )}
    </div>
  );
}