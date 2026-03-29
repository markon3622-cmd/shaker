"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Booking {
  id: string;
  sessionType: "call" | "video" | "inperson";
  sessionLabel: string;
  country: string;
  preferredTime: string;
  whatsapp: string;
  email: string;
  notes: string;
  timestamp: string;
  status: "pending" | "contacted" | "confirmed" | "cancelled";
}

const ADMIN_TOKEN = process.env.NEXT_PUBLIC_ADMIN_TOKEN ?? "shakir-admin-2024";

const STATUS_CONFIG = {
  pending:   { label: "جديد",        color: "bg-amber-100 text-amber-700 border-amber-200" },
  contacted: { label: "تم التواصل", color: "bg-blue-100 text-blue-700 border-blue-200" },
  confirmed: { label: "مؤكد",        color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  cancelled: { label: "ملغي",        color: "bg-red-100 text-red-700 border-red-200" },
};

const TIME_LABELS: Record<string, string> = {
  morning: "🌅 صباحاً (9-12)",
  noon:    "☀️ ظهراً (12-4)",
  evening: "🌆 مساءً (4-8)",
  night:   "🌙 ليلاً (8-11)",
};

const SESSION_ICONS: Record<string, string> = {
  call: "📞", video: "🎥", inperson: "🏥",
};

export default function AdminBookingsPage() {
  const [authed, setAuthed] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [loginError, setLoginError] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "pending" | "contacted" | "confirmed" | "cancelled">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchBookings = useCallback(async (token: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings", { headers: { "x-admin-token": token } });
      if (!res.ok) return;
      const data = await res.json();
      setBookings(data.bookings ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleLogin() {
    if (tokenInput === ADMIN_TOKEN) {
      setAuthed(true);
      fetchBookings(tokenInput);
    } else {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 2000);
    }
  }

  async function updateStatus(id: string, status: Booking["status"]) {
    setUpdating(id);
    await fetch("/api/bookings/status", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": ADMIN_TOKEN },
      body: JSON.stringify({ id, status }),
    });
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    setUpdating(null);
  }

  async function handleDelete(id: string) {
    await fetch("/api/bookings/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "x-admin-token": ADMIN_TOKEN },
      body: JSON.stringify({ id }),
    });
    setBookings((prev) => prev.filter((b) => b.id !== id));
    if (expanded === id) setExpanded(null);
  }

  const filtered = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);
  const counts = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    contacted: bookings.filter((b) => b.status === "contacted").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-2 px-5">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-3xl">📅</div>
            <h1 className="text-2xl font-bold text-slate-800">إدارة الحجوزات</h1>
            <p className="mt-1 text-sm text-slate-400">د. محمد شاكر</p>
          </div>
          <div className="card-hero p-6">
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder="رمز الدخول"
              dir="ltr"
              className={`mb-4 w-full rounded-xl border px-4 py-3 text-sm text-white bg-white/5 outline-none placeholder:text-white/30 focus:bg-white/10 ${loginError ? "border-red-400" : "border-white/20 focus:border-violet-400"}`}
            />
            {loginError && <p className="mb-3 text-center text-xs text-red-400">رمز الدخول غلط</p>}
            <button onClick={handleLogin} className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 py-3 text-sm font-bold text-white hover:opacity-90">
              دخول
            </button>
          </div>
          <div className="mt-4 text-center">
            <Link href="/admin" className="text-xs text-white/50 hover:text-white/80">← لوحة الرسائل</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-2" dir="rtl">
      <div className="border-b border-slate-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-xs text-primary-600 hover:underline font-medium">← الرسائل</Link>
            <div>
              <h1 className="text-lg font-bold text-slate-800">إدارة الحجوزات</h1>
              <p className="text-xs text-slate-400">د. محمد شاكر</p>
            </div>
          </div>
          <button onClick={() => fetchBookings(ADMIN_TOKEN)} disabled={loading}
            className="btn-secondary flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50">
            <svg className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            تحديث
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-5 py-5">
        <div className="mb-5 grid grid-cols-4 gap-2">
          {(["pending","contacted","confirmed","cancelled"] as const).map((s) => (
            <div key={s} onClick={() => setFilter(filter === s ? "all" : s)}
              className={`rounded-xl border p-3 text-center cursor-pointer transition-all hover:opacity-80 ${filter === s ? "ring-2 ring-violet-400 ring-offset-1" : ""} ${STATUS_CONFIG[s].color}`}>
              <div className="text-xl font-bold">{counts[s]}</div>
              <div className="mt-0.5 text-[10px] font-medium">{STATUS_CONFIG[s].label}</div>
            </div>
          ))}
        </div>

        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-card-sm" style={{border:"1px solid #e8eaf6"}}>
          {(["all","pending","contacted","confirmed","cancelled"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`flex-shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${filter === f ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
              {f === "all" ? `الكل (${counts.all})` : `${STATUS_CONFIG[f].label} (${counts[f]})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <svg className="h-8 w-8 animate-spin text-violet-500" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 text-4xl">📭</div>
            <p className="font-semibold text-slate-600">مفيش حجوزات هنا</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((b) => (
              <BookingCard key={b.id} booking={b} isExpanded={expanded === b.id} isUpdating={updating === b.id}
                onToggle={() => setExpanded(expanded === b.id ? null : b.id)}
                onStatusChange={(s) => updateStatus(b.id, s)} onDelete={() => handleDelete(b.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BookingCard({ booking, isExpanded, isUpdating, onToggle, onStatusChange, onDelete }: {
  booking: Booking; isExpanded: boolean; isUpdating: boolean;
  onToggle: () => void; onStatusChange: (s: Booking["status"]) => void; onDelete: () => void;
}) {
  const date = new Date(booking.timestamp);
  const dateStr = date.toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
  const timeStr = date.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  const cfg = STATUS_CONFIG[booking.status];

  return (
    <div className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-all ${booking.status === "pending" ? "border-amber-200" : "border-gray-100"}`}>
      <button onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-right hover:bg-slate-50 transition-colors">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-xl" style={{background:"#e0e7ff"}}>
          {SESSION_ICONS[booking.sessionType]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${cfg.color}`}>{cfg.label}</span>
            <span className="text-xs font-semibold text-gray-700">{booking.sessionLabel}</span>
            <span className="text-xs text-gray-400">📍 {booking.country}</span>
          </div>
          <p className="text-xs text-gray-500">{TIME_LABELS[booking.preferredTime] ?? booking.preferredTime}</p>
        </div>
        <div className="flex-shrink-0 text-left text-white/30">
          <p className="text-[10px] text-gray-400 whitespace-nowrap">{dateStr}</p>
          <p className="text-[10px] text-gray-400 whitespace-nowrap">{timeStr}</p>
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3 animate-fade-up">
          <div className="mb-3 rounded-xl bg-violet-50 border border-violet-100 p-3">
            <p className="mb-2 text-xs font-bold text-violet-700">بيانات التواصل:</p>
            {booking.whatsapp && (
              <a href={`https://wa.me/${booking.whatsapp.replace(/[^0-9]/g,"")}`} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-emerald-700 hover:underline mb-1">
                <span>📱</span><span dir="ltr">{booking.whatsapp}</span>
              </a>
            )}
            {booking.email && (
              <a href={`mailto:${booking.email}`} className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                <span>📧</span><span dir="ltr">{booking.email}</span>
              </a>
            )}
            {booking.notes && (
              <p className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-500">📝 {booking.notes}</p>
            )}
          </div>

          <div className="mb-3">
            <p className="mb-2 text-xs font-semibold text-slate-500">تحديث الحالة:</p>
            <div className="flex flex-wrap gap-2">
              {(["pending","contacted","confirmed","cancelled"] as const).map((s) => (
                <button key={s} onClick={() => onStatusChange(s)} disabled={booking.status === s || isUpdating}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-60 ${
                    booking.status === s ? STATUS_CONFIG[s].color + " ring-2 ring-offset-1 ring-current" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}>
                  {STATUS_CONFIG[s].label}
                </button>
              ))}
            </div>
          </div>

          <button onClick={onDelete} className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            حذف الحجز
          </button>
        </div>
      )}
    </div>
  );
}
