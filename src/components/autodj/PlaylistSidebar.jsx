import React, { useState } from "react";
import { ListMusic, Plus, Trash2, Music } from "lucide-react";

export default function PlaylistSidebar({
  playlists,
  activePlaylist,
  onSelect,
  onCreate,
  onDelete,
  trackCounts,
}) {
  const [newName, setNewName] = useState("");

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreate(newName.trim());
    setNewName("");
  };

  const handleDelete = (pl) => {
    if (
      !confirm(
        `Excluir a playlist "${pl.name}"? As faixas ficarão sem categoria.`
      )
    )
      return;
    onDelete(pl);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5">
      <div className="mb-4 flex items-center gap-2">
        <ListMusic className="h-4 w-4 text-cyan-400" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          Playlists
        </h3>
      </div>

      <form onSubmit={handleCreate} className="mb-3 flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nova playlist..."
          className="flex-1 rounded-lg border border-white/10 bg-[#0d0d14] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/50"
        />
        <button
          type="submit"
          disabled={!newName.trim()}
          className="rounded-lg bg-cyan-400/10 p-2 text-cyan-400 hover:bg-cyan-400/20 disabled:opacity-30"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      <button
        onClick={() => onSelect("all")}
        className={`mb-1 flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${
          activePlaylist === "all"
            ? "bg-cyan-400/10 text-cyan-400"
            : "text-slate-300 hover:bg-white/5"
        }`}
      >
        <span className="flex items-center gap-2">
          <Music className="h-4 w-4" />
          Todas as faixas
        </span>
        <span className="text-xs text-slate-500">{trackCounts.all || 0}</span>
      </button>

      {trackCounts.none > 0 && (
        <button
          onClick={() => onSelect("none")}
          className={`mb-1 flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${
            activePlaylist === "none"
              ? "bg-cyan-400/10 text-cyan-400"
              : "text-slate-300 hover:bg-white/5"
          }`}
        >
          <span className="flex items-center gap-2">
            <Music className="h-4 w-4" />
            Sem categoria
          </span>
          <span className="text-xs text-slate-500">{trackCounts.none}</span>
        </button>
      )}

      <div className="my-2 border-t border-white/5" />

      {playlists.length === 0 ? (
        <p className="px-3 py-4 text-center text-xs text-slate-500">
          Nenhuma playlist criada.
        </p>
      ) : (
        <div className="space-y-1">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              className={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${
                activePlaylist === pl.name
                  ? "bg-cyan-400/10 text-cyan-400"
                  : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <button
                onClick={() => onSelect(pl.name)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <span
                  className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                  style={{ background: pl.color || "#00d4ff" }}
                />
                <span className="truncate">{pl.name}</span>
              </button>
              <div className="flex items-center gap-1">
                <span className="text-xs text-slate-500">
                  {trackCounts[pl.name] || 0}
                </span>
                <button
                  onClick={() => handleDelete(pl)}
                  className="rounded p-1 text-slate-500 opacity-0 transition-all hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}