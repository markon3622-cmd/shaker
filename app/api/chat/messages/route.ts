import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

// POST: save a message to a chat session
export async function POST(req: NextRequest) {
  try {
    const { sessionId, sender, text } = await req.json();

    if (!sessionId || !sender || !text?.trim()) {
      return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
    }

    if (!["user", "doctor"].includes(sender)) {
      return NextResponse.json({ error: "sender غير صحيح" }, { status: 400 });
    }

    if (text.trim().length > 3000) {
      return NextResponse.json({ error: "الرسالة طويلة جداً" }, { status: 400 });
    }

    const supabase = createServerClient();

    // Insert message
    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        session_id: sessionId,
        sender,
        text: text.trim(),
      })
      .select("id, created_at")
      .single();

    if (error) {
      // If session doesn't exist yet, create it first then retry
      if (error.code === "23503") {
        await supabase
          .from("chat_sessions")
          .upsert({ session_id: sessionId, last_active: new Date().toISOString() }, { onConflict: "session_id" });

        const { data: retryData, error: retryError } = await supabase
          .from("chat_messages")
          .insert({ session_id: sessionId, sender, text: text.trim() })
          .select("id, created_at")
          .single();

        if (retryError) {
          console.error("[chat/messages POST retry]", retryError);
          return NextResponse.json({ error: "خطأ في حفظ الرسالة" }, { status: 500 });
        }

        return NextResponse.json({ success: true, id: retryData.id }, { status: 201 });
      }

      console.error("[chat/messages POST]", error);
      return NextResponse.json({ error: "خطأ في حفظ الرسالة" }, { status: 500 });
    }

    // Update session last_active (non-blocking)
    supabase
      .from("chat_sessions")
      .update({ last_active: new Date().toISOString() })
      .eq("session_id", sessionId)
      .then(() => {});

    return NextResponse.json({ success: true, id: data.id }, { status: 201 });
  } catch (err) {
    console.error("[chat/messages POST]", err);
    return NextResponse.json({ error: "خطأ" }, { status: 500 });
  }
}

// GET: load message history for a session (for reconnect)
export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("sessionId");
  if (!sessionId) return NextResponse.json({ error: "sessionId مطلوب" }, { status: 400 });

  const supabase = createServerClient();

  const { data, error } = await supabase
    .from("chat_messages")
    .select("id, sender, text, created_at")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true })
    .limit(200);

  if (error) {
    console.error("[chat/messages GET]", error);
    return NextResponse.json({ error: "خطأ في التحميل" }, { status: 500 });
  }

  return NextResponse.json({ messages: data });
}
