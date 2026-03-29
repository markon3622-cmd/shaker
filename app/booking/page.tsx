"use client";
import { useState } from "react";
import Link from "next/link";

type SessionType = "call" | "video" | "inperson" | "";
type Status = "idle" | "submitting" | "success" | "error";

interface BookingData { sessionType: SessionType; country: string; preferredTime: string; whatsapp: string; email: string; notes: string; }

const INITIAL: BookingData = { sessionType:"", country:"", preferredTime:"", whatsapp:"", email:"", notes:"" };

const SESSION_TYPES = [
  { id:"call" as const,     icon:"📞", label:"مكالمة صوتية", desc:"هاتف أو واتساب" },
  { id:"video" as const,    icon:"🎥", label:"فيديو كول",    desc:"زووم أو واتساب" },
  { id:"inperson" as const, icon:"🏥", label:"حضوري",        desc:"في العيادة" },
];

const COUNTRIES = ["مصر","السعودية","الإمارات","الكويت","قطر","البحرين","عُمان","الأردن","لبنان","فلسطين","العراق","سوريا","المغرب","تونس","الجزائر","ليبيا","اليمن","المملكة المتحدة","فرنسا","ألمانيا","أمريكا","كندا","أستراليا","دولة أخرى"];

const TIMES = [
  { value:"morning", label:"🌅 صباحاً", sub:"9 — 12" },
  { value:"noon",    label:"☀️ ظهراً",  sub:"12 — 4" },
  { value:"evening", label:"🌆 مساءً",  sub:"4 — 8" },
  { value:"night",   label:"🌙 ليلاً",  sub:"8 — 11" },
];

const STEPS = ["نوع الجلسة","الوقت والمكان","التواصل","تأكيد"];

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<BookingData>(INITIAL);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [bookingId, setBookingId] = useState("");

  const upd = <K extends keyof BookingData>(k: K, v: BookingData[K]) => setData((p) => ({ ...p, [k]: v }));

  async function submit() {
    setStatus("submitting"); setErrorMsg("");
    try {
      const res = await fetch("/api/bookings", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data) });
      const j = await res.json();
      if (!res.ok) { setErrorMsg(j.error ?? "حدث خطأ"); setStatus("error"); return; }
      setBookingId(j.id ?? ""); setStatus("success");
    } catch { setErrorMsg("تعذّر الاتصال"); setStatus("error"); }
  }

  if (status === "success") {
    const s = SESSION_TYPES.find((x) => x.id === data.sessionType);
    const t = TIMES.find((x) => x.value === data.preferredTime);
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-2 px-5">
        <div className="w-full max-w-sm animate-scale-in card-hero p-8 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full text-4xl" style={{ background:"linear-gradient(135deg,#d1fae5,#a7f3d0)" }}>🎉</div>
          <h2 className="mb-1 text-xl font-bold text-slate-800">تم الحجز بنجاح!</h2>
          <p className="mb-5 text-sm text-slate-500">د. محمد شاكر هيتواصل معاك قريباً على {data.whatsapp ? "واتساب" : "الإيميل"}.</p>
          <div className="mb-5 space-y-2.5 rounded-2xl p-4 text-right" style={{ background:"#f8f9ff", border:"1px solid #e0e7ff" }}>
            {[["نوع الجلسة", `${s?.icon} ${s?.label}`],["الدولة", data.country],["الوقت", `${t?.label} (${t?.sub})`],data.whatsapp ? ["واتساب", data.whatsapp] : null].filter(Boolean).map((row) => row && (
              <div key={row[0]} className="flex items-center justify-between text-sm">
                <span className="text-slate-400">{row[0]}</span>
                <span className="font-bold text-slate-700">{row[1]}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2.5">
            <Link href="/chat"><div className="btn-primary flex items-center justify-center gap-2 py-3 text-sm">💬 محادثة مجهولة في الانتظار</div></Link>
            <Link href="/"><div className="btn-secondary flex items-center justify-center py-3 text-sm">رجوع للرئيسية</div></Link>
          </div>
          {bookingId && <p className="mt-4 text-[10px] text-slate-300" dir="ltr">ID: {bookingId}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-2">
      {/* Header */}
      <div className="bg-white px-4 py-3" style={{ borderBottom:"1px solid #e8eaf6" }}>
        <div className="flex items-center gap-3">
          <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-xl bg-surface-3 text-slate-500 hover:bg-gray-200 transition-colors">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
          </Link>
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-800">احجز جلسة · د. محمد شاكر</p>
            <p className="text-xs text-slate-400">الخطوة {step} من {STEPS.length}</p>
          </div>
        </div>
        {/* Progress */}
        <div className="mt-3 flex gap-1.5">
          {STEPS.map((_,i) => (
            <div key={i} className="h-1.5 flex-1 rounded-full transition-all duration-500" style={{ background: i+1 <= step ? "linear-gradient(90deg,#6366f1,#4f46e5)" : "#e8eaf6" }} />
          ))}
        </div>
      </div>

      <div className="px-5 py-6 animate-in-1">
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <div><h2 className="text-lg font-bold text-slate-800">اختار نوع الجلسة</h2><p className="text-sm text-slate-400">إيه أنسب طريقة تتكلم فيها؟</p></div>
            <div className="flex flex-col gap-3">
              {SESSION_TYPES.map((t) => (
                <button key={t.id} onClick={() => upd("sessionType", t.id)}
                  className={`flex items-center gap-4 rounded-2xl p-4 text-right transition-all ${data.sessionType === t.id ? "shadow-card-md" : "bg-white hover:shadow-card-sm"}`}
                  style={{ border: data.sessionType === t.id ? "2px solid #6366f1" : "1.5px solid #e8eaf6", background: data.sessionType === t.id ? "#f0f0ff" : "white" }}>
                  <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl text-2xl transition-all ${data.sessionType === t.id ? "shadow-sm" : ""}`}
                    style={{ background: data.sessionType === t.id ? "linear-gradient(135deg,#6366f1,#4f46e5)" : "#f1f3fb" }}>
                    {t.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-800">{t.label}</p>
                    <p className="text-xs text-slate-400">{t.desc}</p>
                  </div>
                  <div className={`h-5 w-5 flex-shrink-0 rounded-full border-2 flex items-center justify-center transition-all ${data.sessionType === t.id ? "border-primary-500 bg-primary-500" : "border-slate-300"}`}>
                    {data.sessionType === t.id && <svg className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>}
                  </div>
                </button>
              ))}
            </div>
            <NextBtn disabled={!data.sessionType} onClick={() => setStep(2)} />
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <div><h2 className="text-lg font-bold text-slate-800">الوقت والمكان</h2><p className="text-sm text-slate-400">عشان نختار الموعد المناسب ليك</p></div>
            <div className="card p-4">
              <label className="mb-2 block text-sm font-bold text-slate-700">دولتك</label>
              <div className="relative">
                <select value={data.country} onChange={(e) => upd("country",e.target.value)} className="input-field appearance-none px-4 py-3 text-sm" dir="rtl">
                  <option value="">اختار بلدك</option>
                  {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/></svg>
              </div>
            </div>
            <div className="card p-4">
              <label className="mb-3 block text-sm font-bold text-slate-700">الوقت المفضل</label>
              <div className="grid grid-cols-2 gap-2">
                {TIMES.map((t) => (
                  <button key={t.value} onClick={() => upd("preferredTime",t.value)}
                    className="flex flex-col items-center gap-0.5 rounded-xl p-3 transition-all"
                    style={{ border: data.preferredTime === t.value ? "2px solid #6366f1" : "1.5px solid #e8eaf6", background: data.preferredTime === t.value ? "#f0f0ff" : "#f8f9ff" }}>
                    <span className="text-xl">{t.label.split(" ")[0]}</span>
                    <span className={`text-xs font-bold ${data.preferredTime === t.value ? "text-primary-600" : "text-slate-600"}`}>{t.label.split(" ").slice(1).join(" ")}</span>
                    <span className="text-[10px] text-slate-400">{t.sub}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2.5">
              <BackBtn onClick={() => setStep(1)} />
              <NextBtn disabled={!data.country || !data.preferredTime} onClick={() => setStep(3)} className="flex-1" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <div><h2 className="text-lg font-bold text-slate-800">بيانات التواصل</h2><p className="text-sm text-slate-400">عشان نتواصل معاك لتأكيد الموعد</p></div>
            <div className="card p-4 flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-bold text-slate-700">واتساب <span className="font-normal text-slate-400">(مفضّل)</span></label>
                <div className="relative">
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">📱</span>
                  <input type="tel" value={data.whatsapp} onChange={(e) => upd("whatsapp",e.target.value)} placeholder="01012345678" dir="ltr" className="input-field py-2.5 pr-9 pl-4 text-sm text-right" />
                </div>
              </div>
              <div className="flex items-center gap-3"><div className="flex-1 border-t border-slate-100"/><span className="text-xs text-slate-400">أو</span><div className="flex-1 border-t border-slate-100"/></div>
              <div>
                <label className="mb-1.5 block text-sm font-bold text-slate-700">إيميل</label>
                <div className="relative">
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">📧</span>
                  <input type="email" value={data.email} onChange={(e) => upd("email",e.target.value)} placeholder="example@email.com" dir="ltr" className="input-field py-2.5 pr-9 pl-4 text-sm" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-bold text-slate-700">ملاحظات <span className="font-normal text-slate-400">(اختياري)</span></label>
                <textarea value={data.notes} onChange={(e) => upd("notes",e.target.value)} placeholder="أي تفاصيل إضافية…" rows={3} dir="rtl" className="input-field resize-none px-4 py-3 text-sm" />
              </div>
            </div>
            <div className="rounded-2xl p-3 text-xs font-medium text-amber-700" style={{ background:"#fffbeb", border:"1px solid #fde68a" }}>🔒 بياناتك خاصة ولن تُشارك مع أي جهة</div>
            <div className="flex gap-2.5">
              <BackBtn onClick={() => setStep(2)} />
              <NextBtn disabled={!data.whatsapp.trim() && !data.email.trim()} onClick={() => setStep(4)} label="مراجعة الحجز" className="flex-1" />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-4">
            <div><h2 className="text-lg font-bold text-slate-800">مراجعة وتأكيد</h2><p className="text-sm text-slate-400">تأكد من البيانات قبل الإرسال</p></div>
            <div className="card-hero overflow-hidden">
              <div className="px-5 py-4 text-center" style={{ background:"linear-gradient(135deg,#6366f1,#4f46e5)" }}>
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">{SESSION_TYPES.find((s) => s.id === data.sessionType)?.icon}</div>
                <p className="font-bold text-white text-lg">{SESSION_TYPES.find((s) => s.id === data.sessionType)?.label}</p>
                <p className="text-sm text-white/70">مع د. محمد شاكر</p>
              </div>
              <div className="divide-y divide-slate-100 px-5">
                {[["📍","الدولة",data.country],["🕐","الوقت",`${TIMES.find((t)=>t.value===data.preferredTime)?.label} (${TIMES.find((t)=>t.value===data.preferredTime)?.sub})`],data.whatsapp?["📱","واتساب",data.whatsapp]:null,data.email?["📧","إيميل",data.email]:null,data.notes?["📝","ملاحظات",data.notes]:null].filter(Boolean).map((r) => r && (
                  <div key={r[1]} className="flex items-center gap-3 py-3">
                    <span>{r[0]}</span>
                    <span className="text-sm text-slate-400 w-16">{r[1]}</span>
                    <span className="flex-1 text-sm font-bold text-slate-700 text-left">{r[2]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl p-3 text-xs text-primary-600" style={{ background:"#f0f0ff", border:"1px solid #c7d2fe" }}>✅ بعد الإرسال سيتواصل معك الدكتور لتأكيد الموعد</div>
            {status === "error" && <div className="animate-fade-up rounded-2xl p-3 text-sm text-red-600" style={{ background:"#fef2f2", border:"1px solid #fecaca" }}>⚠️ {errorMsg}</div>}
            <div className="flex gap-2.5">
              <BackBtn onClick={() => setStep(3)} disabled={status==="submitting"} />
              <button onClick={submit} disabled={status==="submitting"}
                className="btn-primary flex flex-1 items-center justify-center gap-2 py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed">
                {status === "submitting" ? <><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>جاري الإرسال…</> : "🎉 تأكيد الحجز"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function NextBtn({ onClick, disabled, label="التالي ←", className="w-full" }: { onClick:()=>void; disabled?:boolean; label?:string; className?:string }) {
  return <button onClick={onClick} disabled={disabled} className={`btn-primary py-3.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed ${className}`}>{label}</button>;
}
function BackBtn({ onClick, disabled }: { onClick:()=>void; disabled?:boolean }) {
  return <button onClick={onClick} disabled={disabled} className="btn-secondary px-5 py-3.5 text-sm disabled:opacity-50">← السابق</button>;
}
