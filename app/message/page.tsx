"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Status = "idle" | "sending" | "sent" | "error";

export default function MessagePage() {
  const [message, setMessage] = useState("");
  const [wantReply, setWantReply] = useState(false);
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [country, setCountry] = useState("");
  const MAX_CHARS = 2000;

  useEffect(() => {
    try {
      const TZ: Record<string, string> = {
        "Africa/Cairo":"مصر","Asia/Riyadh":"السعودية","Asia/Dubai":"الإمارات",
        "Asia/Kuwait":"الكويت","Asia/Qatar":"قطر","Asia/Bahrain":"البحرين",
        "Asia/Muscat":"عُمان","Asia/Amman":"الأردن","Asia/Beirut":"لبنان",
        "Asia/Baghdad":"العراق","Asia/Damascus":"سوريا","Africa/Tripoli":"ليبيا",
        "Africa/Tunis":"تونس","Africa/Algiers":"الجزائر","Africa/Casablanca":"المغرب",
      };
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setCountry(TZ[tz] ?? (navigator.language.startsWith("ar") ? "دولة عربية" : "دولة أخرى"));
    } catch { setCountry("غير محدد"); }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() || status === "sending") return;
    setStatus("sending"); setErrorMsg("");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message, wantsReply, whatsapp: wantReply ? whatsapp : "", email: wantReply ? email : "", country }),
      });
      const data = await res.json();
      if (!res.ok) { setErrorMsg(data.error ?? "حدث خطأ"); setStatus("error"); return; }
      setStatus("sent");
    } catch { setErrorMsg("تعذّر الاتصال"); setStatus("error"); }
  }

  if (status === "sent") return (
    <div className="flex min-h-screen items-center justify-center bg-surface-2 px-5">
      <div className="w-full max-w-sm animate-scale-in card-hero p-8 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full text-5xl" style={{ background: "linear-gradient(135deg,#d1fae5,#a7f3d0)" }}>✅</div>
        <h2 className="mb-2 text-xl font-bold text-slate-800">تم الإرسال!</h2>
        <p className="mb-5 text-sm leading-relaxed text-slate-500">رسالتك وصلت لد. محمد شاكر{wantReply ? " وهيرد عليك قريباً." : "."}</p>
        <div className="mb-5 rounded-2xl p-3 text-xs font-medium text-emerald-700" style={{ background: "#d1fae5", border: "1px solid #a7f3d0" }}>🔒 هويتك ظلت مجهولة تماماً</div>
        <div className="flex flex-col gap-2.5">
          <Link href="/booking"><div className="btn-primary flex items-center justify-center gap-2 py-3 text-sm">📅 احجز جلسة مع الدكتور</div></Link>
          <Link href="/"><div className="btn-secondary flex items-center justify-center py-3 text-sm">رجوع للرئيسية</div></Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-2">
      {/* Header */}
      <div className="bg-white px-4 py-3" style={{ borderBottom: "1px solid #e8eaf6" }}>
        <div className="flex items-center gap-3">
          <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-xl bg-surface-3 text-slate-500 hover:bg-gray-200 transition-colors">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
          </Link>
          <div>
            <p className="text-sm font-bold text-slate-800">ابعت رسالة مجهولة</p>
            <p className="text-xs text-slate-400">د. محمد شاكر{country ? ` · ${country}` : ""}</p>
          </div>
        </div>
      </div>

      <div className="px-5 py-6">
        {/* Icon */}
        <div className="mb-6 text-center animate-in-1">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl text-3xl" style={{ background: "linear-gradient(135deg,#e0e7ff,#ede9fe)", boxShadow: "0 4px 16px rgba(99,102,241,0.15)" }}>✉️</div>
          <h1 className="text-lg font-bold text-slate-800">اكتب اللي في بالك</h1>
          <p className="mt-1 text-sm text-slate-400">هويتك محمية — مش محتاج تعرّف عن نفسك</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 animate-in-2">
          {/* Textarea card */}
          <div className="card p-4">
            <label className="mb-2 block text-sm font-bold text-slate-700">رسالتك <span className="text-red-400">*</span></label>
            <textarea
              value={message}
              onChange={(e) => { if (e.target.value.length <= MAX_CHARS) setMessage(e.target.value); }}
              placeholder="اكتب اللي في بالك هنا… مفيش حد هيعرف مين أنت"
              rows={6} dir="rtl" required
              className="input-field resize-none px-4 py-3 text-sm"
            />
            <p className="mt-1 text-left text-xs text-slate-400">{message.length} / {MAX_CHARS}</p>
          </div>

          {/* Reply checkbox */}
          <div className="card p-4">
            <label className="flex cursor-pointer items-center gap-3">
              <div className="relative flex-shrink-0">
                <input type="checkbox" checked={wantReply} onChange={(e) => setWantReply(e.target.checked)} className="sr-only" />
                <div className={`flex h-6 w-6 items-center justify-center rounded-lg border-2 transition-all ${wantReply ? "border-primary-500 bg-primary-500" : "border-slate-300 bg-white"}`}>
                  {wantReply && <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">هل تريد رد؟</p>
                <p className="text-xs text-slate-400">بياناتك لن تُشارك مع أي جهة</p>
              </div>
            </label>

            <div className={`overflow-hidden transition-all duration-300 ${wantReply ? "mt-4 max-h-48 opacity-100" : "max-h-0 opacity-0"}`}>
              <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
                <div className="relative">
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">📱</span>
                  <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="واتساب" dir="rtl" className="input-field py-2.5 pr-9 pl-4 text-sm" />
                </div>
                <div className="relative">
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">📧</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="إيميل (اختياري)" dir="ltr" className="input-field py-2.5 pr-9 pl-4 text-sm text-right" />
                </div>
              </div>
            </div>
          </div>

          {/* Error */}
          {status === "error" && (
            <div className="animate-fade-up rounded-2xl p-3 text-sm text-red-600" style={{ background: "#fef2f2", border: "1px solid #fecaca" }}>⚠️ {errorMsg}</div>
          )}

          {/* Submit */}
          <button type="submit" disabled={!message.trim() || status === "sending"}
            className="btn-primary flex w-full items-center justify-center gap-2 py-3.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed">
            {status === "sending" ? (
              <><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>جاري الإرسال…</>
            ) : <><span>🔒</span>إرسال الرسالة</>}
          </button>
          <p className="text-center text-xs text-slate-400">رسالتك مشفرة وهويتك مجهولة</p>
        </form>
      </div>
    </div>
  );
}
