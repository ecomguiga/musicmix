const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";
import { Send, Loader2, CheckCircle2 } from "lucide-react";

export default function MusicRequestForm({ onSubmitted }) {
  const [form, setForm] = useState({
    listener_name: "",
    song_name: "",
    artist_name: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.listener_name.trim() || !form.song_name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await db.entities.MusicRequest.create({
        listener_name: form.listener_name.trim(),
        song_name: form.song_name.trim(),
        artist_name: form.artist_name.trim(),
        message: form.message.trim(),
        status: "pendente",
      });
      setSuccess(true);
      setForm({ listener_name: "", song_name: "", artist_name: "", message: "" });
      if (onSubmitted) onSubmitted();
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      setError("Não foi possível enviar seu pedido. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#0d0d14] px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Seu Nome *
          </label>
          <input
            type="text"
            required
            value={form.listener_name}
            onChange={(e) => setForm({ ...form, listener_name: e.target.value })}
            placeholder="Como você se chama?"
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Artista / Banda
          </label>
          <input
            type="text"
            value={form.artist_name}
            onChange={(e) => setForm({ ...form, artist_name: e.target.value })}
            placeholder="Ex: Coldplay"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-300">
          Música Desejada *
        </label>
        <input
          type="text"
          required
          value={form.song_name}
          onChange={(e) => setForm({ ...form, song_name: e.target.value })}
          placeholder="Ex: Yellow"
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-300">
          Recado para o Locutor
        </label>
        <textarea
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Deixe uma mensagem para ser lida no ar..."
          rows={3}
          className={inputClass + " resize-none"}
        />
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg bg-green-500/10 border border-green-500/20 px-4 py-3 text-sm text-green-400">
          <CheckCircle2 className="h-4 w-4" />
          Pedido enviado com sucesso! O locutor já pode ver seu pedido.
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="group relative flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-bold text-[#0a0a0f] transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {submitting ? "Enviando..." : "Enviar Pedido"}
      </button>
    </form>
  );
}