const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import { Settings as SettingsIcon, Save, Loader2, CheckCircle2, Radio, FolderUp } from "lucide-react";

export default function Settings() {
  const [configId, setConfigId] = useState(null);
  const [form, setForm] = useState({
    station_name: "MusicMix",
    slogan: "A melhor música está aqui",
    shoutcast_ip: "",
    shoutcast_port: "8000",
    mountpoint: "",
    stream_url: "",
    logo_url: "",
    ftp_host: "",
    ftp_port: "21",
    ftp_user: "",
    ftp_password: "",
    ftp_directory: "/media",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    db.entities.StationConfig
      .list()
      .then((configs) => {
        if (configs && configs.length > 0) {
          const c = configs[0];
          setConfigId(c.id);
          setForm({
            station_name: c.station_name || "MusicMix",
            slogan: c.slogan || "",
            shoutcast_ip: c.shoutcast_ip || "",
            shoutcast_port: c.shoutcast_port || "8000",
            mountpoint: c.mountpoint || "",
            stream_url: c.stream_url || "",
            logo_url: c.logo_url || "",
            ftp_host: c.ftp_host || "",
            ftp_port: c.ftp_port || "21",
            ftp_user: c.ftp_user || "",
            ftp_password: c.ftp_password || "",
            ftp_directory: c.ftp_directory || "/media",
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (configId) {
        await db.entities.StationConfig.update(configId, form);
      } else {
        const created = await db.entities.StationConfig.create(form);
        setConfigId(created.id);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 4000);
    } catch (err) {
      // bubble
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#0d0d14] px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20";

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Configurações</h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure os dados da estação e a conexão com o servidor Shoutcast
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Station Info */}
        <div className="rounded-2xl border border-white/5 bg-[#14141c] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Informações da Estação
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Nome da Estação
              </label>
              <input
                type="text"
                value={form.station_name}
                onChange={(e) =>
                  setForm({ ...form, station_name: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Slogan
              </label>
              <input
                type="text"
                value={form.slogan}
                onChange={(e) => setForm({ ...form, slogan: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              URL do Logo (opcional)
            </label>
            <input
              type="url"
              value={form.logo_url}
              onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
              className={inputClass}
              placeholder="https://..."
            />
          </div>
        </div>

        {/* Shoutcast Config */}
        <div className="rounded-2xl border border-white/5 bg-[#14141c] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <SettingsIcon className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Servidor Shoutcast
            </h2>
          </div>

          <p className="text-xs text-slate-500 -mt-2">
            Configure o IP, porta e mountpoint para extrair metadados da música
            atual e contagem de ouvintes.
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                IP do Servidor
              </label>
              <input
                type="text"
                value={form.shoutcast_ip}
                onChange={(e) =>
                  setForm({ ...form, shoutcast_ip: e.target.value })
                }
                className={inputClass}
                placeholder="ex: 192.168.1.100 ou stream.meuservidor.com"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Porta
              </label>
              <input
                type="text"
                value={form.shoutcast_port}
                onChange={(e) =>
                  setForm({ ...form, shoutcast_port: e.target.value })
                }
                className={inputClass}
                placeholder="8000"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Mountpoint
            </label>
            <input
              type="text"
              value={form.mountpoint}
              onChange={(e) =>
                setForm({ ...form, mountpoint: e.target.value })
              }
              className={inputClass}
              placeholder="ex: stream (deixe vazio se não houver)"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              URL Direta do Stream (opcional)
            </label>
            <input
              type="url"
              value={form.stream_url}
              onChange={(e) =>
                setForm({ ...form, stream_url: e.target.value })
              }
              className={inputClass}
              placeholder="https://servidor:porta/mount — sobrescreve IP/porta/mountpoint"
            />
            <p className="mt-1 text-xs text-slate-500">
              Se preenchido, usa esta URL para o áudio do player.
            </p>
          </div>
        </div>

        {/* FTP Config */}
        <div className="rounded-2xl border border-white/5 bg-[#14141c] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FolderUp className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Servidor FTP (Upload de Mídia)
            </h2>
          </div>
          <p className="-mt-2 text-xs text-slate-500">
            Configure as credenciais para que locutores enviem músicas via
            cliente FTP (ex: FileZilla). Os dados aparecem no painel do Auto DJ.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Host FTP
              </label>
              <input
                type="text"
                value={form.ftp_host}
                onChange={(e) =>
                  setForm({ ...form, ftp_host: e.target.value })
                }
                className={inputClass}
                placeholder="ftp.seuservidor.com"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Porta
              </label>
              <input
                type="text"
                value={form.ftp_port}
                onChange={(e) =>
                  setForm({ ...form, ftp_port: e.target.value })
                }
                className={inputClass}
                placeholder="21"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Usuário
              </label>
              <input
                type="text"
                value={form.ftp_user}
                onChange={(e) =>
                  setForm({ ...form, ftp_user: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Senha
              </label>
              <input
                type="password"
                value={form.ftp_password}
                onChange={(e) =>
                  setForm({ ...form, ftp_password: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Diretório de Mídia
            </label>
            <input
              type="text"
              value={form.ftp_directory}
              onChange={(e) =>
                setForm({ ...form, ftp_directory: e.target.value })
              }
              className={inputClass}
              placeholder="/media"
            />
          </div>
        </div>

        {/* Save */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-[#0a0a0f] transition-transform hover:scale-105 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Salvando..." : "Salvar Configurações"}
          </button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-green-400">
              <CheckCircle2 className="h-4 w-4" />
              Configurações salvas!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}