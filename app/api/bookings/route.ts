import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";
import { sendBookingEmail } from "@/lib/email";
import type { BookingRequest } from "@/lib/supabase";

const VALID_SESSION_TYPES = ["call", "video", "inperson"] as const;
const VALID_TIMES = ["morning", "noon", "evening", "night"];

const SESSION_LABELS: Record<string, { label: string; icon: string }> = {
  call:     { label: "مكالمة صوتية", icon: "📞" },
  video:    { label: "فيديو كول",    icon: "🎥" },
  inperson: { label: "حضوري",        icon: "🏥" },
};

// ── POST: submit booking ──────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionType, country, preferredTime, whatsapp, email, notes } = body;

    if (!VALID_SESSION_TYPES.includes(sessionType)) {
      return NextResponse.json({ error: "نوع الجلسة غير صحيح" }, { status: 400 });
    }
    if (!country?.trim()) {
      return NextResponse.json({ error: "الدولة مطلوبة" }, { status: 400 });
    }
    if (!VALID_TIMES.includes(preferredTime)) {
      return NextResponse.json({ error: "الوقت المفضل مطلوب" }, { status: 400 });
    }
    if (!whatsapp?.trim() && !email?.trim()) {
      return NextResponse.json({ error: "بيانات التواصل مطلوبة" }, { status: 400 });
    }

    const supabase = createServerClient();
    const session = SESSION_LABELS[sessionType];

    const { data, error } = await supabase
      .from("booking_requests")
      .insert({
        session_type:   sessionType,
        session_label:  session.label,
        country:        country.trim(),
        preferred_time: preferredTime,
        whatsapp:       whatsapp?.trim() || null,
        email:          email?.trim() || null,
        notes:          notes?.trim() || null,
        status:         "pending",
      })
      .select("*")
      .single();

    if (error) {
      console.error("[bookings POST]", error);
      return NextResponse.json({ error: "حدث خطأ، حاول تاني" }, { status: 500 });
    }

    // Send email notification (non-blocking)
    sendBookingEmail({
      id:            data.id,
      sessionType:   data.session_type,
      sessionLabel:  data.session_label,
      country:       data.country,
      preferredTime: data.preferred_time,
      whatsapp:      data.whatsapp ?? "",
      email:         data.email ?? "",
      notes:         data.notes ?? "",
      timestamp:     data.created_at,
      status:        data.status,
    }).catch((err) => console.error("[Email]", err));

    return NextResponse.json({ success: true, id: data.id }, { status: 201 });
  } catch (err) {
    console.error("[bookings POST]", err);
    return NextResponse.json({ error: "حدث خطأ، حاول تاني" }, { status: 500 });
  }
}

// ── GET: admin — fetch all bookings ──────────────────────────────────────────
export async function GET(req: NextRequest) {
  const token = req.headers.get("x-admin-token");
  if (token !== (process.env.ADMIN_TOKEN ?? "shakir-admin-2024")) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("booking_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[bookings GET]", error);
    return NextResponse.json({ error: "خطأ في التحميل" }, { status: 500 });
  }

  // Map snake_case DB fields → camelCase for frontend compatibility
  const bookings = data.map((b) => ({
    id:            b.id,
    sessionType:   b.session_type,
    sessionLabel:  b.session_label,
    country:       b.country,
    preferredTime: b.preferred_time,
    whatsapp:      b.whatsapp,
    email:         b.email,
    notes:         b.notes,
    status:        b.status,
    timestamp:     b.created_at,
  }));

  return NextResponse.json({ bookings });
}
