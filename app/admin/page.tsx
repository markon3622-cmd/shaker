"use client";

import { useState, useEffect, useCallback } from "react";

interface AnonMessage {
  id: string;
  text: string;
  wantsReply: boolean;
  whatsapp?: string;
  email?: string;
  country?: string;
  timestamp: string;
  read: boolean;
}

const ADMIN_TOKEN = process.env.NEXT_PUBLIC_ADMIN_TOKEN ?? "shakir-admin-2024";

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [loginError, setLoginError] = useState(false);
  const [messages, setMessages] = useState<AnonMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread" | "reply">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchMessages = useCallback(async (token: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/messages", {
        headers: { "x-admin-token": token },
      });
      if (!res.ok) return;
      const data = await res.json();
      setMessages(data.messages ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleLogin() {
    if (tokenInput === ADMIN_TOKEN) {
      setAuthed(true);
      fetchMessages(tokenInput);
    } else {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 2000);
    }
  }

  async function markRead(id: string) {
    await fetch("/api/messages/read", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": ADMIN_TOKEN },
      body: JSON.stringify({ id }),
    });
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  }

  async function handleDelete(id: string) {
    setDeleting(id);
    await fetch("/api/messages/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "x-admin-token": ADMIN_TOKEN },
      body: JSON.stringify({ id }),
    });
    setMessages((prev) => prev.filter((m) => m.id !== id));
    setDeleting(null);
    if (expanded === id) setExpanded(null);
  }

  function toggleExpand(id: string) {
    if (expanded !== id) markRead(id);
    setExpanded((prev) => (prev === id ? null : id));
  }

  const filtered = messages.filter((m) => {
    if (filter === "unread") return !m.read;
    if (filter === "reply") return m.wantsReply;
    return true;
  });

  const unreadCount = messages.filter((m) => !m.read).length;
  const replyCount = messages.filter((m) => m.wantsReply).length;

  // ── Login screen ──────────────────────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-2 px-5">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-3xl">
              🔐
            </div>
            <h1 className="text-2xl font-bold text-slate-800">لوحة الإدارة</h1>
            <p className="mt-1 text-sm text-slate-400">د. محمد شاكر — الرسائل المجهولة</p>
          </div>
          <div className="card-hero p-6">
            <label className="mb-2 block text-sm font-medium text-white/80">رمز الدخول</label>
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder="أدخل رمز الدخول"
              dir="ltr"
              className={`mb-4 w-full rounded-xl border px-4 py-3 text-sm text-white bg-white/5 outline-none transition-all placeholder:text-white/30 focus:bg-white/10 ${
                loginError ? "border-red-400" : "border-white/20 focus:border-violet-400"
              }`}
            />
            {loginError && (
              <p className="mb-3 text-center text-xs text-red-400 animate-fade-up">رمز الدخول غلط</p>
            )}
            <button
              onClick={handleLogin}
              className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 py-3 text-sm font-bold text-white transition-all hover:opacity-90 active:scale-[0.98]"
            >
              دخول
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Dashboard ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-surface-2" dir="rtl">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-800">لوحة الرسائل المجهولة</h1>
            <p className="text-xs text-slate-400">د. محمد شاكر</p>
          </div>
          <button
            onClick={() => fetchMessages(ADMIN_TOKEN)}
            disabled={loading}
            className="btn-secondary flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50"
          >
            <svg className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            تحديث
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-5 py-5">
        {/* Stats */}
        <div className="mb-5 grid grid-cols-3 gap-3">
          <StatCard label="إجمالي الرسائل" value={messages.length} color="violet" />
          <StatCard label="غير مقروءة" value={unreadCount} color="amber" />
          <StatCard label="يريد رد" value={replyCount} color="emerald" />
        </div>

        {/* Filter tabs */}
        <div className="mb-4 flex gap-2 rounded-xl bg-white p-1 shadow-sm border border-gray-100">
          {(["all", "unread", "reply"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                filter === f
                  ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {f === "all" ? `الكل (${messages.length})` : f === "unread" ? `غير مقروءة (${unreadCount})` : `يريد رد (${replyCount})`}
            </button>
          ))}
        </div>

        {/* Messages list */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <svg className="h-8 w-8 animate-spin text-violet-500" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <p className="text-sm text-gray-500">جاري تحميل الرسائل…</p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 text-4xl">📭</div>
            <p className="font-semibold text-slate-600">مفيش رسائل هنا</p>
            <p className="mt-1 text-sm text-gray-400">
              {filter === "unread" ? "كل الرسائل اتقرأت" : filter === "reply" ? "مفيش رسائل طالبة رد" : "لسه مفيش رسائل واصلة"}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((msg) => (
              <MessageCard
                key={msg.id}
                msg={msg}
                isExpanded={expanded === msg.id}
                isDeleting={deleting === msg.id}
                onToggle={() => toggleExpand(msg.id)}
                onDelete={() => handleDelete(msg.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    violet: "bg-violet-50 border-violet-100 text-violet-700",
    amber: "bg-amber-50 border-amber-100 text-amber-700",
    emerald: "bg-emerald-50 border-emerald-100 text-emerald-700",
  };
  return (
    <div className={`rounded-xl border p-3 text-center ${colors[color]}`}>
      <div className="text-2xl font-bold">{value}</div>
      <div className="mt-0.5 text-xs opacity-80">{label}</div>
    </div>
  );
}

function MessageCard({
  msg,
  isExpanded,
  isDeleting,
  onToggle,
  onDelete,
}: {
  msg: AnonMessage;
  isExpanded: boolean;
  isDeleting: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const date = new Date(msg.timestamp);
  const dateStr = date.toLocaleDateString("ar-EG", { day: "numeric", month: "short", year: "numeric" });
  const timeStr = date.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  const preview = msg.text.length > 80 ? msg.text.slice(0, 80) + "…" : msg.text;

  return (
    <div className={`overflow-hidden rounded-2xl bg-white transition-all ${!msg.read ? "shadow-card-md" : "shadow-card-sm"}`} style={{border:!msg.read?"1.5px solid #a5b4fc":"1px solid #e8eaf6"}}>
      {/* Card header */}
      <button
        onClick={onToggle}
        className="flex w-full items-start gap-3 p-4 text-right transition-colors hover:bg-slate-50"
      >
        {/* Unread dot */}
        <div className="mt-1.5 flex-shrink-0">
          {!msg.read ? (
            <div className="h-2.5 w-2.5 rounded-full bg-violet-500" />
          ) : (
            <div className="h-2.5 w-2.5 rounded-full bg-gray-200" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="mb-1 flex items-center gap-2 flex-wrap">
            {!msg.read && (
              <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                جديد
              </span>
            )}
            {msg.wantsReply && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                يريد رد
              </span>
            )}
            {msg.country && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-500">
                📍 {msg.country}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{isExpanded ? msg.text : preview}</p>
        </div>

        <div className="flex-shrink-0 text-left text-white/30">
          <p className="text-[10px] text-gray-400 whitespace-nowrap">{dateStr}</p>
          <p className="text-[10px] text-gray-400 whitespace-nowrap">{timeStr}</p>
        </div>
      </button>

      {/* Expanded details */}
      {isExpanded && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3 animate-fade-up">
          {/* Contact info */}
          {msg.wantsReply && (msg.whatsapp || msg.email) ? (
            <div className="mb-3 rounded-xl p-3" style={{background:"#d1fae5",border:"1px solid #a7f3d0"}}>
              <p className="mb-2 text-xs font-bold text-emerald-700">بيانات التواصل:</p>
              {msg.whatsapp && (
                <a
                  href={`https://wa.me/${msg.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-emerald-700 hover:underline"
                >
                  <span>📱</span>
                  <span dir="ltr">{msg.whatsapp}</span>
                </a>
              )}
              {msg.email && (
                <a
                  href={`mailto:${msg.email}`}
                  className="flex items-center gap-2 text-sm text-emerald-800 hover:underline mt-1"
                >
                  <span>📧</span>
                  <span dir="ltr">{msg.email}</span>
                </a>
              )}
            </div>
          ) : msg.wantsReply ? (
            <div className="mb-3 rounded-xl px-3 py-2 text-xs text-amber-700" style={{background:"#fffbeb",border:"1px solid #fde68a"}}>
              أراد ردًا لكنه لم يترك بيانات تواصل
            </div>
          ) : null}

          {/* Delete button */}
          <button
            onClick={onDelete}
            disabled={isDeleting}
            className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition-all hover:bg-red-100 active:scale-[0.97] disabled:opacity-50"
          >
            {isDeleting ? (
              <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : (
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            )}
            حذف الرسالة
          </button>
        </div>
      )}
    </div>
  );
}
