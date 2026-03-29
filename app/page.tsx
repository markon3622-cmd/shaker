import Link from "next/link";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(160deg, #f0f0ff 0%, #f8f9ff 50%, #f0fff8 100%)" }}>

      {/* Soft background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full opacity-40" style={{ background: "radial-gradient(circle, #c7d2fe, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full opacity-30" style={{ background: "radial-gradient(circle, #a7f3d0, transparent 70%)", filter: "blur(80px)" }} />
        <div className="absolute top-1/2 right-1/4 h-64 w-64 rounded-full opacity-20" style={{ background: "radial-gradient(circle, #ddd6fe, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      {/* ── NAV ── */}
      <nav className="animate-in-1 relative z-20 flex items-center justify-between px-5 pt-5 md:px-8">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl text-xl" style={{ background: "linear-gradient(135deg,#6366f1,#4f46e5)", boxShadow: "0 4px 12px rgba(99,102,241,0.35)" }}>
            🧠
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">د. محمد شاكر</p>
            <p className="text-[10px] font-medium text-slate-400">معالج نفسي متخصص</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600 md:flex" style={{ border: "1px solid #a7f3d0" }}>
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            متاح الآن
          </span>
          <Link href="/booking">
            <div className="btn-primary px-4 py-2 text-sm">احجز جلسة</div>
          </Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <main className="relative z-10 flex min-h-[calc(100vh-72px)] flex-col items-center justify-center px-5 pb-16 pt-8 text-center">

        {/* Top badge */}
        <div className="animate-in-1 mb-6">
          <span className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-primary-600" style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.18)" }}>
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-500" />
            سري 100% · بدون تسجيل · مجهول الهوية
          </span>
        </div>

        {/* Headline */}
        <div className="animate-in-2 mb-4 max-w-md">
          <h1 className="text-4xl font-black leading-tight text-slate-800 md:text-5xl">
            اتكلم
            <span className="mx-2 gradient-text">براحتك…</span>
          </h1>
          <h2 className="mt-1 text-3xl font-bold text-slate-500 md:text-4xl">محدش هيعرفك</h2>
        </div>

        <p className="animate-in-3 mb-10 max-w-xs text-sm leading-relaxed text-slate-500">
          مكان آمن للتكلم مع متخصص — بدون خوف، بدون حكم، بدون هوية
        </p>

        {/* ── MAIN CARD ── */}
        <div className="animate-in-4 w-full max-w-sm">
          <div className="card-hero p-6">

            {/* Doctor avatar */}
            <div className="mb-5 flex flex-col items-center">
              <div className="animate-float relative mb-3 flex h-20 w-20 items-center justify-center rounded-full text-4xl" style={{ background: "linear-gradient(135deg,#e0e7ff,#ede9fe)", border: "3px solid white", boxShadow: "0 8px 24px rgba(99,102,241,0.20)" }}>
                🧠
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-xs" style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
                  ✓
                </div>
              </div>
              <p className="font-bold text-slate-800">د. محمد شاكر</p>
              <p className="text-xs text-slate-400">معالج نفسي · متاح الآن</p>
            </div>

            {/* CTAs */}
            <div className="flex flex-col gap-3">
              <Link href="/chat" className="block">
                <button className="btn-primary flex w-full items-center justify-center gap-2 py-3.5 text-sm">
                  <span className="text-base">💬</span> ابدأ محادثة مجهولة
                </button>
              </Link>
              <div className="grid grid-cols-2 gap-2.5">
                <Link href="/message" className="block">
                  <button className="btn-secondary flex w-full items-center justify-center gap-1.5 py-3 text-sm">
                    <span>✉️</span> ابعت رسالة
                  </button>
                </Link>
                <Link href="/booking" className="block">
                  <button className="btn-accent flex w-full items-center justify-center gap-1.5 py-3 text-sm">
                    <span>📅</span> احجز جلسة
                  </button>
                </Link>
              </div>
            </div>

            {/* Privacy note */}
            <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl py-2" style={{ background: "#f8f9ff" }}>
              <span className="text-xs">🔒</span>
              <p className="text-[11px] font-medium text-slate-400">مشفّر · مجهول · محمي تماماً</p>
            </div>
          </div>
        </div>

        {/* Trust pills */}
        <div className="animate-in-5 mt-6 flex flex-wrap justify-center gap-2">
          {TRUST.map(({ icon, label }) => (
            <div key={label} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-500 shadow-sm" style={{ border: "1px solid #e8eaf6" }}>
              <span>{icon}</span>{label}
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="mt-12 w-full max-w-sm">
          <p className="mb-4 text-center text-[11px] font-bold uppercase tracking-widest text-slate-400">إزاي بيشتغل؟</p>
          <div className="flex flex-col gap-2.5">
            {STEPS.map((s, i) => (
              <div key={i} className="flex items-start gap-3 rounded-2xl bg-white p-4 text-right transition-all hover:shadow-md" style={{ border: "1px solid #e8eaf6" }}>
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-lg" style={{ background: "linear-gradient(135deg,#e0e7ff,#ede9fe)" }}>
                  {s.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-700">{s.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}

const TRUST = [
  { icon: "🔒", label: "بدون تسجيل" },
  { icon: "🙈", label: "مجهول الهوية" },
  { icon: "🛡️", label: "مشفّر بالكامل" },
  { icon: "🤍", label: "بيئة آمنة" },
];

const STEPS = [
  { icon: "🎭", title: "هويتك مجهولة دايماً", desc: "مش محتاج تسجل أو تدي أي بيانات شخصية" },
  { icon: "💬", title: "تكلم بحرية كاملة", desc: "شاركنا أي حاجة بتحس بيها بدون أي خوف" },
  { icon: "🔐", title: "خصوصيتك محمية", desc: "كل المحادثات مشفرة ولا تُحفظ بعد انتهاء الجلسة" },
];
