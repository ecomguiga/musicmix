const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  UserPlus,
  Loader2,
  Mic2,
  Upload,
} from "lucide-react";

import { Image } from "@/components/ui/image";
import { Switch } from "@/components/ui/switch";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  bio: "",
  photo_url: "",
  show_name: "",
  can_broadcast: true,
  active: true,
};

export default function LocutoresManager() {
  const [locutors, setLocutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [inviting, setInviting] = useState(null);
  const [inviteMsg, setInviteMsg] = useState(null);

  const load = () => {
    setLoading(true);
    db.entities.Locutor
      .list()
      .then((data) => setLocutors(data || []))
      .catch(() => setLocutors([]))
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

  const openEdit = (l) => {
    setForm({ ...EMPTY, ...l });
    setEditing(l);
    setShowForm(true);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const { file_url } = await db.integrations.Core.UploadFile({ file });
      setForm((f) => ({ ...f, photo_url: file_url }));
    } catch {
      // bubble
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await db.entities.Locutor.update(editing.id, form);
      } else {
        await db.entities.Locutor.create(form);
      }
      setShowForm(false);
      load();
    } catch {
      // bubble
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (l) => {
    if (!confirm(`Excluir locutor "${l.name}"?`)) return;
    await db.entities.Locutor.delete(l.id);
    load();
  };

  const handleToggle = async (l, field, value) => {
    await db.entities.Locutor.update(l.id, { [field]: value });
    load();
  };

  const handleInvite = async (l) => {
    if (!l.email) {
      setInviteMsg({ type: "error", text: "Cadastre um email no perfil do locutor primeiro." });
      return;
    }
    setInviting(l.id);
    try {
      await db.users.inviteUser(l.email, "user");
      setInviteMsg({ type: "success", text: `Convite enviado para ${l.email}` });
    } catch (err) {
      setInviteMsg({
        type: "error",
        text: "Falha ao enviar convite. Verifique se o email é válido.",
      });
    } finally {
      setInviting(null);
      setTimeout(() => setInviteMsg(null), 4000);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#0d0d14] px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Locutores</h1>
          <p className="text-sm text-slate-400 mt-1">
            Cadastro de locutores, perfis e permissões de transmissão ao vivo
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-[#0a0a0f] transition-transform hover:scale-105"
        >
          <Plus className="h-4 w-4" />
          Novo Locutor
        </button>
      </div>

      {inviteMsg && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            inviteMsg.type === "success"
              ? "bg-green-500/10 border-green-500/20 text-green-400"
              : "bg-red-500/10 border-red-500/20 text-red-400"
          }`}
        >
          {inviteMsg.text}
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full flex justify-center py-16">
            <div className="h-8 w-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
          </div>
        ) : locutors.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-white/5 bg-[#14141c] py-16 text-center">
            <Mic2 className="mx-auto h-12 w-12 text-slate-600 mb-3" />
            <p className="text-slate-400">Nenhum locutor cadastrado.</p>
          </div>
        ) : (
          locutors.map((l) => (
            <div
              key={l.id}
              className="rounded-2xl border border-white/5 bg-[#14141c] p-5"
            >
              <div className="flex items-start gap-3">
                <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-cyan-400/10 ring-1 ring-white/10">
                  {l.photo_url ? (
                    <Image
                      src={l.photo_url}
                      alt={l.name}
                      className="h-full w-full"
                      fittingType="fill"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-cyan-400 text-lg font-bold">
                      {l.name?.[0]?.toUpperCase() || "?"}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-100 truncate">{l.name}</p>
                  {l.show_name && (
                    <p className="text-xs text-cyan-400 truncate">{l.show_name}</p>
                  )}
                  {l.email && (
                    <p className="text-xs text-slate-500 truncate">{l.email}</p>
                  )}
                </div>
              </div>

              {l.bio && (
                <p className="mt-3 text-xs text-slate-400 line-clamp-2">{l.bio}</p>
              )}

              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Pode Transmitir</span>
                  <Switch
                    checked={l.can_broadcast ?? true}
                    onCheckedChange={(v) => handleToggle(l, "can_broadcast", v)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Ativo</span>
                  <Switch
                    checked={l.active ?? true}
                    onCheckedChange={(v) => handleToggle(l, "active", v)}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                {l.email && (
                  <button
                    onClick={() => handleInvite(l)}
                    disabled={inviting === l.id}
                    title="Enviar convite de acesso ao painel"
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 disabled:opacity-50 transition-colors"
                  >
                    {inviting === l.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UserPlus className="h-3.5 w-3.5" />
                    )}
                    Convidar
                  </button>
                )}
                <button
                  onClick={() => openEdit(l)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-cyan-400 transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(l)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowForm(false)}
          />
          <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#14141c] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">
                {editing ? "Editar Locutor" : "Novo Locutor"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Photo */}
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-cyan-400/10 ring-1 ring-white/10">
                  {form.photo_url ? (
                    <Image
                      src={form.photo_url}
                      alt="preview"
                      className="h-full w-full"
                      fittingType="fill"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-cyan-400/40">
                      <Mic2 className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div>
                  <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 hover:bg-white/10 transition-colors">
                    {uploadingPhoto ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {uploadingPhoto ? "Enviando..." : "Enviar Foto"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      disabled={uploadingPhoto}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Nome *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClass}
                  placeholder="Nome do locutor"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={inputClass}
                    placeholder="email@exemplo.com"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">
                    Telefone
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className={inputClass}
                    placeholder="(00) 00000-0000"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Programa
                </label>
                <input
                  type="text"
                  value={form.show_name}
                  onChange={(e) => setForm({ ...form, show_name: e.target.value })}
                  className={inputClass}
                  placeholder="Nome do programa que apresenta"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Biografia
                </label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  rows={2}
                  className={inputClass + " resize-none"}
                  placeholder="Breve biografia do locutor..."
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