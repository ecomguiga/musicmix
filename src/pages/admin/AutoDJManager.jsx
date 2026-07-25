const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import {
  Upload,
  Trash2,
  Music,
  Loader2,
  Disc3,
  Clock,
  Layers,
} from "lucide-react";

import { Switch } from "@/components/ui/switch";
import FtpInfoCard from "@/components/autodj/FtpInfoCard";
import PlaylistSidebar from "@/components/autodj/PlaylistSidebar";

function formatDuration(seconds) {
  if (!seconds) return "—";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatTotalDuration(seconds) {
  if (!seconds) return "0min";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}min`;
  return `${mins}min`;
}

function formatPlayedAt(date) {
  if (!date) return "Nunca";
  return new Date(date).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 backdrop-blur-xl">
      <div className="flex items-center gap-1.5 text-slate-400">
        <Icon className="h-3.5 w-3.5" />
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-0.5 text-lg font-bold tabular-nums text-slate-100">
        {value}
      </p>
    </div>
  );
}

export default function AutoDJManager() {
  const [tracks, setTracks] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [autodjEnabled, setAutodjEnabled] = useState(false);
  const [configId, setConfigId] = useState(null);
  const [toggling, setToggling] = useState(false);
  const [form, setForm] = useState({ title: "", artist: "", playlist: "" });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [fileDuration, setFileDuration] = useState(0);
  const [uploadError, setUploadError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState({
    current: 0,
    total: 0,
  });
  const [activePlaylist, setActivePlaylist] = useState("all");

  const loadTracks = () => {
    setLoading(true);
    db.entities.AutoDJTrack
      .list("-created_date", 200)
      .then((data) => setTracks(data || []))
      .catch(() => setTracks([]))
      .finally(() => setLoading(false));
  };

  const loadPlaylists = () => {
    db.entities.Playlist
      .list("-created_date", 100)
      .then((data) => setPlaylists(data || []))
      .catch(() => setPlaylists([]));
  };

  const loadConfig = () => {
    db.entities.StationConfig.list().then((configs) => {
      if (configs && configs.length > 0) {
        setConfig(configs[0]);
        setConfigId(configs[0].id);
        setAutodjEnabled(configs[0].autodj_enabled ?? false);
      }
    });
  };

  useEffect(() => {
    loadTracks();
    loadPlaylists();
    loadConfig();
  }, []);

  const trackCounts = {
    all: tracks.length,
    none: tracks.filter((t) => !t.playlist).length,
  };
  playlists.forEach((p) => {
    trackCounts[p.name] = tracks.filter((t) => t.playlist === p.name).length;
  });

  const filteredTracks =
    activePlaylist === "all"
      ? tracks
      : activePlaylist === "none"
      ? tracks.filter((t) => !t.playlist)
      : tracks.filter((t) => t.playlist === activePlaylist);

  const totalDuration = tracks.reduce((sum, t) => sum + (t.duration || 0), 0);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setSelectedFiles(files);
    setUploadError(null);
    setFileDuration(0);
    if (files.length === 1) {
      const audio = new Audio();
      audio.preload = "metadata";
      audio.src = URL.createObjectURL(files[0]);
      audio.onloadedmetadata = () => {
        setFileDuration(audio.duration || 0);
        URL.revokeObjectURL(audio.src);
      };
      if (!form.title) {
        const name = files[0]
          .name.replace(/\.mp3$/i, "")
          .replace(/[_-]/g, " ");
        setForm((f) => ({ ...f, title: name }));
      }
    } else {
      setForm((f) => ({ ...f, title: "" }));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFiles.length) return;
    setUploading(true);
    setUploadError(null);
    setUploadProgress({ current: 0, total: selectedFiles.length });
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        setUploadProgress({ current: i + 1, total: selectedFiles.length });
        const { file_url } = await db.integrations.Core.UploadFile({
          file,
        });
        const title =
          selectedFiles.length === 1 && form.title.trim()
            ? form.title.trim()
            : file.name.replace(/\.mp3$/i, "").replace(/[_-]/g, " ");
        await db.entities.AutoDJTrack.create({
          title,
          artist: form.artist.trim(),
          playlist: form.playlist || "",
          file_url,
          duration: selectedFiles.length === 1 ? Math.round(fileDuration) : 0,
        });
      }
      setForm({ title: "", artist: "", playlist: "" });
      setSelectedFiles([]);
      setFileDuration(0);
      setUploadProgress({ current: 0, total: 0 });
      loadTracks();
    } catch (err) {
      setUploadError(
        "Falha no upload de um ou mais arquivos. Verifique e tente novamente."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (track) => {
    if (!confirm(`Excluir "${track.title}"?`)) return;
    await db.entities.AutoDJTrack.delete(track.id);
    loadTracks();
  };

  const handleMoveTrack = async (track, newPlaylist) => {
    await db.entities.AutoDJTrack.update(track.id, {
      playlist: newPlaylist === "none" ? "" : newPlaylist,
    });
    loadTracks();
  };

  const handleToggle = async (enabled) => {
    setToggling(true);
    try {
      if (configId) {
        await db.entities.StationConfig.update(configId, {
          autodj_enabled: enabled,
        });
        setAutodjEnabled(enabled);
      }
    } catch {
      // bubble
    } finally {
      setToggling(false);
    }
  };

  const handleCreatePlaylist = async (name) => {
    await db.entities.Playlist.create({ name });
    loadPlaylists();
  };

  const handleDeletePlaylist = async (pl) => {
    await db.entities.Playlist.delete(pl.id);
    const playlistTracks = tracks.filter((t) => t.playlist === pl.name);
    if (playlistTracks.length > 0) {
      await db.entities.AutoDJTrack.bulkUpdate(
        playlistTracks.map((t) => ({ id: t.id, playlist: "" }))
      );
    }
    if (activePlaylist === pl.name) setActivePlaylist("all");
    loadPlaylists();
    loadTracks();
  };

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#0d0d14] px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20";

  return (
    <div className="space-y-6">
      {/* Header + Stats */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Auto DJ</h1>
          <p className="mt-1 text-sm text-slate-400">
            Gerencie mídia, playlists e o Auto DJ da estação
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Stat icon={Music} label="Faixas" value={tracks.length} />
          <Stat icon={Layers} label="Playlists" value={playlists.length} />
          <Stat
            icon={Clock}
            label="Duração"
            value={formatTotalDuration(totalDuration)}
          />
        </div>
      </div>

      {/* Auto DJ Toggle */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                autodjEnabled ? "bg-cyan-400/10" : "bg-slate-500/10"
              }`}
            >
              <Disc3
                className={`h-5 w-5 ${autodjEnabled ? "animate-spin text-cyan-400" : "text-slate-500"}`}
                style={autodjEnabled ? { animationDuration: "3s" } : {}}
              />
            </div>
            <div>
              <p className="font-semibold text-slate-100">Auto DJ</p>
              <p className="text-sm text-slate-400">
                {autodjEnabled
                  ? "Ativado — toca quando não há transmissão ao vivo"
                  : "Desativado"}
              </p>
            </div>
          </div>
          <Switch
            checked={autodjEnabled}
            onCheckedChange={handleToggle}
            disabled={toggling}
          />
        </div>
      </div>

      {/* Grid: Sidebar | Main */}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <div className="space-y-4">
          <FtpInfoCard config={config} />
          <PlaylistSidebar
            playlists={playlists}
            activePlaylist={activePlaylist}
            onSelect={setActivePlaylist}
            onCreate={handleCreatePlaylist}
            onDelete={handleDeletePlaylist}
            trackCounts={trackCounts}
          />
        </div>

        {/* Main */}
        <div className="space-y-4">
          {/* Upload */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-300">
              Adicionar Música
            </h2>
            <form onSubmit={handleUpload} className="space-y-4">
              {selectedFiles.length <= 1 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    Título
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className={inputClass}
                    placeholder="Nome da música (auto do arquivo)"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    Artista
                  </label>
                  <input
                    type="text"
                    value={form.artist}
                    onChange={(e) =>
                      setForm({ ...form, artist: e.target.value })
                    }
                    className={inputClass}
                    placeholder="Nome do artista"
                  />
                </div>
              </div>
              ) : (
                <div className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-4 py-3 text-sm text-cyan-300">
                  {selectedFiles.length} arquivos selecionados — o título de
                  cada faixa será extraído do nome do arquivo.
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Playlist
                </label>
                <select
                  value={form.playlist}
                  onChange={(e) =>
                    setForm({ ...form, playlist: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="">Sem categoria</option>
                  {playlists.map((pl) => (
                    <option key={pl.id} value={pl.name}>
                      {pl.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Arquivo MP3 *
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex-1 cursor-pointer rounded-lg border border-dashed border-white/15 bg-[#0d0d14] px-4 py-3 text-sm text-slate-400 transition-colors hover:border-cyan-400/40">
                    <input
                      type="file"
                      accept="audio/mpeg,.mp3"
                      multiple
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    {selectedFiles.length > 0 ? (
                      <span className="text-slate-200">
                        {selectedFiles.length === 1
                          ? selectedFiles[0].name +
                            (fileDuration > 0
                              ? ` (${formatDuration(fileDuration)})`
                              : "")
                          : `${selectedFiles.length} arquivos MP3 selecionados`}
                      </span>
                    ) : (
                      <span>
                        Clique para selecionar arquivos .mp3 (vários de uma vez)
                      </span>
                    )}
                  </label>
                  <button
                    type="submit"
                    disabled={!selectedFiles.length || uploading}
                    className="flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-3 text-sm font-bold text-[#0a0a0f] transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {uploading
                      ? "Enviando..."
                      : `Enviar${
                          selectedFiles.length > 1
                            ? ` (${selectedFiles.length})`
                            : ""
                        }`}
                  </button>
                </div>
                {uploading && (
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-cyan-400">
                        Enviando {uploadProgress.current} de {uploadProgress.total}
                        ...
                      </span>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-cyan-400 transition-all"
                        style={{
                          width: `${
                            uploadProgress.total
                              ? (uploadProgress.current / uploadProgress.total) *
                                100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}
                {uploadError && (
                  <p className="mt-2 text-sm text-red-400">{uploadError}</p>
                )}
              </div>
            </form>
          </div>

          {/* Track List */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                {activePlaylist === "all"
                  ? "Todas as faixas"
                  : activePlaylist === "none"
                  ? "Sem categoria"
                  : activePlaylist}
                <span className="ml-2 font-normal text-slate-500">
                  ({filteredTracks.length})
                </span>
              </h2>
            </div>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-400" />
              </div>
            ) : filteredTracks.length === 0 ? (
              <div className="py-12 text-center">
                <Music className="mx-auto mb-3 h-12 w-12 text-slate-600" />
                <p className="text-slate-400">
                  Nenhuma faixa{" "}
                  {activePlaylist !== "all" ? "nesta playlist" : "cadastrada"}.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3 font-semibold">Música</th>
                      <th className="px-4 py-3 font-semibold">Artista</th>
                      <th className="px-4 py-3 font-semibold">Playlist</th>
                      <th className="px-4 py-3 font-semibold">Duração</th>
                      <th className="px-4 py-3 font-semibold">
                        Última Execução
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTracks.map((track) => (
                      <tr
                        key={track.id}
                        className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded bg-cyan-400/10">
                              <Music className="h-4 w-4 text-cyan-400" />
                            </div>
                            <span className="font-medium text-slate-100">
                              {track.title}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {track.artist || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={track.playlist || "none"}
                            onChange={(e) =>
                              handleMoveTrack(track, e.target.value)
                            }
                            className="rounded-lg border border-white/10 bg-[#0d0d14] px-2 py-1 text-xs text-slate-300 outline-none focus:border-cyan-400/50"
                          >
                            <option value="none">Sem categoria</option>
                            {playlists.map((pl) => (
                              <option key={pl.id} value={pl.name}>
                                {pl.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-slate-400">
                          {formatDuration(track.duration)}
                        </td>
                        <td className="px-4 py-3 text-slate-400">
                          {formatPlayedAt(track.played_at)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleDelete(track)}
                            title="Excluir"
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}