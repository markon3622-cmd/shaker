import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";
import { sendBookingEmail } from "@/lib/email";

// ── POST: submit anonymous message ────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, wantsReply, whatsapp, email, country } = body;

    if (!text || typeof text !== "string" || text.trim().length < 2) {
      return NextResponse.json({ error: "الرسالة مطلوبة" }, { status: 400 });
    }
    if (text.trim().length > 2000) {
      return NextResponse.json({ error: "الرسالة طويلة جداً" }, { status: 400 });
    }

    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("anonymous_messages")
      .insert({
        text: text.trim(),
        wants_reply: Boolean(wantsReply),
        whatsapp: wantsReply && whatsapp ? String(whatsapp).trim() : null,
        email: wantsReply && email ? String(email).trim() : null,
        country: country ? String(country).slice(0, 60) : null,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[messages POST]", error);
      return NextResponse.json({ error: "حدث خطأ، حاول تاني" }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data.id }, { status: 201 });
  } catch (err) {
    console.error("[messages POST]", err);
    return NextResponse.json({ error: "حدث خطأ، حاول تاني" }, { status: 500 });
  }
}

// ── GET: admin — fetch all anonymous messages ─────────────────────────────────
export async function GET(req: NextRequest) {
  const token = req.headers.get("x-admin-token");
  if (token !== (process.env.ADMIN_TOKEN ?? "shakir-admin-2024")) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("anonymous_messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[messages GET]", error);
    return NextResponse.json({ error: "خطأ في التحميل" }, { status: 500 });
  }

  return NextResponse.json({ messages: data });
}
