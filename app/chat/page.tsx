"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { getSupabaseBrowser } from "@/lib/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

// ─── Types ────────────────────────────────────────────────────────────────────
type Sender = "user" | "doctor";
type Mood = "ضغط" | "قلق" | "حزن" | "علاقات" | "غضب" | "محتاج أتكلم" | null;
type ChatPhase = "chatting" | "end-confirm" | "ended" | "reconnect";

interface Message {
  id: string;
  text: string;
  sender: Sender;
  time: string;
  isEmergency?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatTime(iso?: string) {
  return (iso ? new Date(iso) : new Date()).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
}
function genSessionId() { return `AX-${Math.floor(1000 + Math.random() * 9000)}-KQ`; }

// ─── Mood config ──────────────────────────────────────────────────────────────
const MOODS: { emoji: string; label: Mood; color: string; bg: string; reply: string }[] = [
  { emoji: "😔", label: "ضغط",          color: "#6366f1", bg: "#e0e7ff", reply: "الضغط الزيادة بيأثر على كل حاجة… شاركني إيه اللي بيحصل." },
  { emoji: "😟", label: "قلق",          color: "#f59e0b", bg: "#fef3c7", reply: "القلق مؤلم جداً… خصوصاً لما بييجي من غير سبب واضح." },
  { emoji: "😢", label: "حزن",          color: "#3b82f6", bg: "#dbeafe", reply: "الحزن إحساس صعب… أنا هنا معاك تماماً." },
  { emoji: "💔", label: "علاقات",       color: "#ec4899", bg: "#fce7f3", reply: "العلاقات ممكن تكون أصعب حاجة… مش لازم تعدي فيها لوحدك." },
  { emoji: "😤", label: "غضب",          color: "#ef4444", bg: "#fee2e2", reply: "الغضب إحساس طبيعي… إيه اللي استفزك؟" },
  { emoji: "🧠", label: "محتاج أتكلم", color: "#10b981", bg: "#d1fae5", reply: "أنا هنا وأنا بسمعك… اتكلم براحتك." },
];

const GENERIC_REPLIES = [
  "أنا فاهم إحساسك… ده تقيل فعلاً.",
  "كويس إنك شاركتني ده. إيه اللي بيحصل أكتر؟",
  "مش لازم تكون عندك إجابة دلوقتي. الأهم إنك اتكلمت.",
  "بسمعك… شاركني أكتر.",
  "كل كلمة بتقولها بتساعدني أفهمك أكتر.",
  "ده موضوع مهم… خلينا نكمل نتكلم فيه.",
];
const PANIC_RESPONSES = [
  "أنا هنا معاك دلوقتي. 💙",
  "خد نفس معايا… شهيق بطيء… وطلعه ببطء.",
  "إيه اللي بتحس بيه دلوقتي بالضبط؟",
];
const INACTIVITY_PROMPTS = [
  "لسه هنا… تقدر تكمل لما تكون مستعد. 🌿",
  "مش لازم تقول حاجة كبيرة. أي حاجة في بالك كفاية.",
  "خد وقتك… أنا مش بستعجلك.",
];
const EMOTIONAL_KEYWORDS = ["مش كويس","تعبان","حزين","خايف","بكي","ضغط","قلق","مش قادر","تعب","زهقت","محتاج","وحيد","صعب","مؤلم","وجع"];
const SESSION_KEY = "shakir-session-id";
const HISTORY_KEY = "shakir-chat-history";

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ChatPage() {
  const sessionId = useRef<string>("");
  const [phase, setPhase] = useState<ChatPhase>("chatting");
  const [mood, setMood] = useState<Mood>(null);
  const [messages, setMessages] = useState<Message[]>([
    { id: "welcome", text: "أهلاً بيك 🤍 تقدر تتكلم براحتك… محدش يعرفك هنا", sender: "doctor", time: formatTime() },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showMoodSheet, setShowMoodSheet] = useState(false);
  const [showBookingNudge, setShowBookingNudge] = useState(false);
  const [showInactivity, setShowInactivity] = useState(false);
  const [inactivityText, setInactivityText] = useState("");
  const [userMsgCount, setUserMsgCount] = useState(0);
  const [isPanic, setIsPanic] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const replyIdx = useRef(0);
  const inactivityIdx = useRef(0);
  const channelRef = useRef<RealtimeChannel | null>(null);

  // Init session
  useEffect(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    const history = localStorage.getItem(HISTORY_KEY);
    if (saved && history) {
      sessionId.current = saved;
      try { setMessages(JSON.parse(history)); } catch { /**/ }
      setPhase("reconnect");
    } else {
      sessionId.current = saved ?? genSessionId();
      localStorage.setItem(SESSION_KEY, sessionId.current);
      fetch("/api/chat/session", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({sessionId:sessionId.current}) }).catch(console.error);
    }
  }, []);

  // Realtime
  useEffect(() => {
    if (!sessionId.current) return;
    let sub: ReturnType<typeof getSupabaseBrowser> | null = null;
    try { sub = getSupabaseBrowser(); } catch { return; }
    const ch = sub.channel(`chat:${sessionId.current}`)
      .on("postgres_changes", { event:"INSERT", schema:"public", table:"chat_messages", filter:`session_id=eq.${sessionId.current}` }, (payload) => {
        const row = payload.new as { id:string; sender:string; text:string; created_at:string };
        if (row.sender === "doctor") {
          setIsTyping(false);
          setMessages((p) => p.find((m) => m.id === row.id) ? p : [...p, { id:row.id, text:row.text, sender:"doctor", time:formatTime(row.created_at) }]);
        }
      }).subscribe();
    channelRef.current = ch;
    return () => { ch.unsubscribe(); channelRef.current = null; };
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, isTyping]);
  useEffect(() => { if (messages.length > 1) localStorage.setItem(HISTORY_KEY, JSON.stringify(messages)); }, [messages]);

  const resetInactivity = useCallback(() => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    setShowInactivity(false);
    inactivityTimer.current = setTimeout(() => {
      setInactivityText(INACTIVITY_PROMPTS[inactivityIdx.current++ % INACTIVITY_PROMPTS.length]);
      setShowInactivity(true);
    }, 20000);
  }, []);

  useEffect(() => { resetInactivity(); return () => { if (inactivityTimer.current) clearTimeout(inactivityTimer.current); }; }, [resetInactivity]);

  function pickReply() {
    const moodConfig = MOODS.find((m) => m.label === mood);
    return GENERIC_REPLIES[replyIdx.current++ % GENERIC_REPLIES.length];
  }

  async function persist(text: string, sender: "user" | "doctor") {
    fetch("/api/chat/messages", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({sessionId:sessionId.current, sender, text}) }).catch(console.error);
  }

  function addDoctor(text: string, delay = 1500) {
    setIsTyping(true);
    setTimeout(() => {
      setMessages((p) => [...p, { id:`doc-${Date.now()}`, text, sender:"doctor", time:formatTime() }]);
      setIsTyping(false);
      persist(text, "doctor");
    }, delay + Math.random() * 400);
  }

  function selectMood(m: typeof MOODS[0]) {
    setMood(m.label);
    setShowMoodSheet(false);
    // Send mood as user message
    const moodMsg: Message = { id:`mood-${Date.now()}`, text:`${m.emoji} أنا حاسس بـ ${m.label}`, sender:"user", time:formatTime() };
    setMessages((p) => [...p, moodMsg]);
    persist(moodMsg.text, "user");
    fetch("/api/chat/session", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({sessionId:sessionId.current, mood:m.label}) }).catch(console.error);
    addDoctor(m.reply, 1000);
    resetInactivity();
  }

  function sendMessage() {
    const text = input.trim();
    if (!text) return;
    setMessages((p) => [...p, { id:`user-${Date.now()}`, text, sender:"user", time:formatTime() }]);
    setInput("");
    setShowInactivity(false);
    resetInactivity();
    const n = userMsgCount + 1;
    setUserMsgCount(n);
    persist(text, "user");
    if (n >= 4 && EMOTIONAL_KEYWORDS.some((k) => text.includes(k)) && !showBookingNudge) {
      setTimeout(() => setShowBookingNudge(true), 3000);
    }
    addDoctor(pickReply());
  }

  function triggerPanic() {
    setIsPanic(true);
    const em: Message = { id:`panic-${Date.now()}`, text:"🆘 أنا مش كويس دلوقتي", sender:"user", time:formatTime(), isEmergency:true };
    setMessages((p) => [...p, em]);
    persist(em.text, "user");
    PANIC_RESPONSES.forEach((t, i) => {
      setTimeout(() => {
        setMessages((p) => [...p, { id:`pr-${i}`, text:t, sender:"doctor", time:formatTime() }]);
        persist(t, "doctor");
        if (i === PANIC_RESPONSES.length - 1) setIsPanic(false);
      }, 1000 + i * 1400);
    });
  }

  function deleteChat() {
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(SESSION_KEY);
    setMessages([]);
    setPhase("ended");
    channelRef.current?.unsubscribe();
  }

  function startFresh() {
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(SESSION_KEY);
    sessionId.current = genSessionId();
    localStorage.setItem(SESSION_KEY, sessionId.current);
    setMessages([{ id:"welcome", text:"أهلاً بيك 🤍 تقدر تتكلم براحتك… محدش يعرفك هنا", sender:"doctor", time:formatTime() }]);
    setPhase("chatting");
    setUserMsgCount(0);
    setShowBookingNudge(false);
    fetch("/api/chat/session", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({sessionId:sessionId.current}) }).catch(console.error);
  }

  if (phase === "reconnect") return <ReconnectScreen onContinue={() => { setPhase("chatting"); addDoctor("رجعت تاني… تحب نكمل من حيث وقفنا؟ 🌿", 700); }} onFresh={startFresh} />;
  if (phase === "ended") return <EndedScreen />;

  const activeMood = MOODS.find((m) => m.label === mood);

  return (
    <div className="flex h-[100dvh] flex-col bg-white">

      {/* ── Header ── */}
      <div className={`flex-shrink-0 flex items-center gap-3 px-4 py-3 shadow-sm transition-colors duration-500 ${isPanic ? "bg-red-600" : "bg-[#075e54]"}`}>
        <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors flex-shrink-0">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
        </Link>

        {/* Avatar */}
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white/20 text-xl">🧠</div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-white">د. محمد شاكر</p>
          <p className="text-[11px] text-white/65">
            {isPanic ? "🆘 وضع طوارئ — أنا هنا معاك" : activeMood ? `${activeMood.emoji} ${activeMood.label}` : "متصل الآن"}
          </p>
        </div>

        {/* End button */}
        <button onClick={() => setPhase("end-confirm")} className="flex-shrink-0 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition-colors">
          إنهاء
        </button>
      </div>

      {/* ── End confirm ── */}
      {phase === "end-confirm" && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) setPhase("chatting"); }}>
          <div className="animate-slide-up w-full max-w-lg rounded-t-3xl bg-white p-6 shadow-2xl">
            <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-gray-200"/>
            <h3 className="mb-1 text-center text-lg font-bold text-slate-800">إنهاء المحادثة</h3>
            <p className="mb-5 text-center text-sm text-slate-500">تحب تعمل إيه بالمحادثة دي؟</p>
            <div className="flex flex-col gap-2.5">
              <button onClick={deleteChat} className="w-full rounded-2xl bg-red-500 py-3 text-sm font-bold text-white hover:bg-red-600 active:scale-[0.98] transition-all">🗑️ امسح وخرج</button>
              <button onClick={() => setPhase("ended")} className="btn-primary w-full py-3 text-sm">💾 احتفظ بيها وخرج</button>
              <button onClick={() => setPhase("chatting")} className="w-full rounded-2xl bg-gray-100 py-3 text-sm font-semibold text-slate-600 hover:bg-gray-200 transition-colors">رجوع للمحادثة</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Mood bottom sheet ── */}
      {showMoodSheet && (
        <div className="absolute inset-0 z-40 flex items-end justify-center bg-black/40 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) setShowMoodSheet(false); }}>
          <div className="animate-slide-up w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-2xl">
            <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-gray-200"/>
            <p className="mb-1 text-center text-base font-bold text-slate-800">إيه اللي بتحس بيه؟</p>
            <p className="mb-5 text-center text-sm text-slate-400">اختار حالتك وهنتكلم فيها</p>
            <div className="grid grid-cols-3 gap-3">
              {MOODS.map((m) => (
                <button key={m.label} onClick={() => selectMood(m)}
                  className={`flex flex-col items-center gap-2 rounded-2xl p-4 transition-all active:scale-95 ${mood === m.label ? "ring-2 shadow-md" : "hover:shadow-sm"}`}
                  style={{ background: m.bg, ringColor: m.color }}>
                  <span className="text-3xl">{m.emoji}</span>
                  <span className="text-xs font-bold" style={{ color: m.color }}>{m.label}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setShowMoodSheet(false)} className="mt-4 w-full rounded-2xl bg-gray-100 py-3 text-sm font-medium text-slate-500 hover:bg-gray-200 transition-colors">
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* ── Messages area ── */}
      <div className="flex-1 overflow-y-auto" style={{ background:"#f0f2f5" }}>
        {/* WhatsApp-style wallpaper pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage:"url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000' fill-rule='evenodd'%3E%3Cpath d='M0 0h20v20H0V0zm20 20h20v20H20V20z'/%3E%3C/g%3E%3C/svg%3E\")" }} />

        <div className="relative z-10 px-3 py-4">
          {/* Date chip */}
          <div className="flex justify-center mb-4">
            <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-slate-500 shadow-sm">
              {new Date().toLocaleDateString("ar-EG", { weekday:"long", day:"numeric", month:"long" })}
            </span>
          </div>

          {/* Session ID chip */}
          <div className="flex justify-center mb-4">
            <span className="rounded-full bg-[#075e54]/10 px-3 py-1 text-[10px] font-medium text-[#075e54]" dir="ltr">
              🔒 Session: #{sessionId.current}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            {messages.map((msg, idx) => {
              const prev = messages[idx - 1];
              const showAvatar = !prev || prev.sender !== msg.sender;
              return <ChatBubble key={msg.id} message={msg} showAvatar={showAvatar} />;
            })}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex items-end gap-2 justify-end">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm" style={{ background:"#075e54" }}>🧠</div>
                <div className="rounded-2xl rounded-bl bg-white px-4 py-3 shadow-sm flex gap-1.5 items-center">
                  <span className="typing-dot h-2 w-2 rounded-full bg-slate-400"/>
                  <span className="typing-dot h-2 w-2 rounded-full bg-slate-400"/>
                  <span className="typing-dot h-2 w-2 rounded-full bg-slate-400"/>
                </div>
              </div>
            )}

            {/* Inactivity */}
            {showInactivity && (
              <div className="flex justify-center my-2">
                <div className="max-w-[70%] rounded-2xl bg-white/90 px-4 py-2.5 text-sm text-slate-600 shadow-sm text-center">
                  {inactivityText}
                </div>
              </div>
            )}

            {/* Booking nudge */}
            {showBookingNudge && (
              <div className="flex justify-center my-2">
                <div className="w-64 rounded-2xl bg-white p-4 shadow-md" style={{ border:"1px solid #e0e7ff" }}>
                  <p className="mb-1 text-center text-sm font-bold text-slate-700">💬 محتاج دعم أعمق؟</p>
                  <p className="mb-3 text-center text-xs text-slate-400">جلسة مع الدكتور هتفيدك أكتر</p>
                  <Link href="/booking"><div className="btn-primary w-full rounded-xl py-2 text-center text-xs">📅 احجز جلسة دلوقتي</div></Link>
                  <button onClick={() => setShowBookingNudge(false)} className="mt-1.5 w-full text-center text-[11px] text-slate-400 hover:text-slate-600">مش دلوقتي</button>
                </div>
              </div>
            )}

            <div ref={messagesEndRef}/>
          </div>
        </div>
      </div>

      {/* ── Input bar ── */}
      <div className="flex-shrink-0 bg-[#f0f2f5] px-3 py-2.5">
        {/* Panic button — subtle, above input */}
        {!isPanic && (
          <button onClick={triggerPanic}
            className="mb-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-red-50 py-2 text-xs font-semibold text-red-500 transition-all hover:bg-red-100 active:scale-[0.98]"
            style={{ border:"1px solid #fecaca" }}>
            🆘 أنا مش كويس دلوقتي
          </button>
        )}

        <div className="flex items-end gap-2">
          {/* Mood button */}
          <button onClick={() => setShowMoodSheet(true)}
            className="flex-shrink-0 flex h-11 w-11 items-center justify-center rounded-full text-xl transition-all hover:scale-110 active:scale-95"
            style={{ background: activeMood ? activeMood.bg : "#e8eaf6", border:`2px solid ${activeMood ? activeMood.color + "40" : "#c7c9e0"}` }}
            title="اختار حالتك">
            {activeMood ? activeMood.emoji : "🎭"}
          </button>

          {/* Text input */}
          <div className="flex flex-1 items-end gap-2 rounded-3xl bg-white px-4 py-2.5 shadow-sm" style={{ border:"1px solid #e8eaf6" }}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => { setInput(e.target.value); resetInactivity(); }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="اكتب رسالة…"
              dir="rtl"
              className="flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 font-cairo min-w-0"
            />
            {/* Booking shortcut inside input */}
            <Link href="/booking" className="flex-shrink-0">
              <span className="text-lg transition-all hover:scale-125" title="احجز جلسة">📅</span>
            </Link>
          </div>

          {/* Send button */}
          <button onClick={sendMessage} disabled={!input.trim()}
            className="flex-shrink-0 flex h-11 w-11 items-center justify-center rounded-full transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: input.trim() ? "#25d366" : "#e8eaf6", boxShadow: input.trim() ? "0 2px 10px rgba(37,211,102,0.4)" : "none" }}>
            <svg className={`h-5 w-5 transition-all ${input.trim() ? "text-white" : "text-slate-400"}`} fill="currentColor" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>

        {/* Hint */}
        <p className="mt-1.5 text-center text-[10px] text-slate-400">🔒 محادثتك مشفرة ومجهولة تماماً</p>
      </div>
    </div>
  );
}

// ─── Chat Bubble ──────────────────────────────────────────────────────────────
function ChatBubble({ message, showAvatar }: { message: Message; showAvatar: boolean }) {
  const isUser = message.sender === "user";

  if (message.isEmergency) return (
    <div className="flex justify-start bubble-enter">
      <div className="max-w-[78%] rounded-2xl rounded-br px-4 py-2.5 shadow-sm" style={{ background:"#fee2e2", border:"1px solid #fecaca" }}>
        <p className="text-sm font-semibold text-red-700">{message.text}</p>
        <p className="mt-0.5 text-right text-[10px] text-red-400" dir="ltr">{message.time}</p>
      </div>
    </div>
  );

  return (
    <div className={`bubble-enter flex items-end gap-2 ${isUser ? "justify-start" : "justify-end"}`}>
      {/* Doctor avatar — only on first of group */}
      {!isUser && (
        <div className={`flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-full text-sm transition-opacity ${showAvatar ? "opacity-100" : "opacity-0"}`}
          style={{ background:"#075e54" }}>
          🧠
        </div>
      )}

      {/* Bubble */}
      <div className={`max-w-[72%] px-3.5 py-2.5 shadow-sm ${
        isUser
          ? "rounded-2xl rounded-br-sm"
          : "rounded-2xl rounded-bl-sm"
      }`}
        style={{ background: isUser ? "#dcf8c6" : "#ffffff" }}>
        <p className="text-sm leading-relaxed text-slate-800">{message.text}</p>
        <div className={`mt-1 flex items-center gap-1 ${isUser ? "justify-end" : "justify-start"}`}>
          <span className="text-[10px] text-slate-400" dir="ltr">{message.time}</span>
          {isUser && (
            <svg className="h-3.5 w-3.5" viewBox="0 0 16 15" fill="#53bdeb">
              <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/>
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Reconnect ────────────────────────────────────────────────────────────────
function ReconnectScreen({ onContinue, onFresh }: { onContinue:()=>void; onFresh:()=>void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f2f5] px-5">
      <div className="w-full max-w-sm animate-scale-in card-hero p-8 text-center">
        <div className="animate-float mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full text-4xl" style={{ background:"linear-gradient(135deg,#e0e7ff,#ede9fe)" }}>🤍</div>
        <h2 className="mb-2 text-xl font-bold text-slate-800">رجعت تاني…</h2>
        <p className="mb-7 text-sm leading-relaxed text-slate-500">عندك محادثة قديمة محفوظة. تحب نكمل من حيث وقفنا؟</p>
        <div className="flex flex-col gap-2.5">
          <button onClick={onContinue} className="btn-primary w-full py-3 text-sm">✅ نكمل من حيث وقفنا</button>
          <button onClick={onFresh} className="btn-secondary w-full py-3 text-sm">ابدأ محادثة جديدة</button>
        </div>
      </div>
    </div>
  );
}

// ─── Ended ────────────────────────────────────────────────────────────────────
function EndedScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f2f5] px-5">
      <div className="w-full max-w-sm animate-scale-in card-hero p-8 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full text-4xl" style={{ background:"linear-gradient(135deg,#d1fae5,#a7f3d0)" }}>🌿</div>
        <h2 className="mb-2 text-xl font-bold text-slate-800">شكراً إنك اتكلمت</h2>
        <p className="mb-7 text-sm leading-relaxed text-slate-500">الخطوة دي شجاعة. لو محتاج دعم أكتر، الدكتور محمد شاكر هنا.</p>
        <div className="flex flex-col gap-2.5">
          <Link href="/booking"><div className="btn-primary flex items-center justify-center gap-2 py-3 text-sm">📅 احجز جلسة مع الدكتور</div></Link>
          <Link href="/"><div className="btn-secondary flex items-center justify-center py-3 text-sm">رجوع للرئيسية</div></Link>
        </div>
      </div>
    </div>
  );
}
