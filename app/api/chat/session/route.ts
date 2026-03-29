import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

// POST: create or update a chat session
export async function POST(req: NextRequest) {
  try {
    const { sessionId, mood } = await req.json();

    if (!sessionId || typeof sessionId !== "string") {
      return NextResponse.json({ error: "sessionId مطلوب" }, { status: 400 });
    }

    const supabase = createServerClient();

    // Upsert: create if not exists, update last_active if exists
    const { error } = await supabase
      .from("chat_sessions")
      .upsert(
        {
          session_id:  sessionId,
          mood:        mood ?? null,
          last_active: new Date().toISOString(),
        },
        { onConflict: "session_id" }
      );

    if (error) {
      console.error("[chat/session POST]", error);
      return NextResponse.json({ error: "خطأ في إنشاء الجلسة" }, { status: 500 });
    }

    return NextResponse.json({ success: true, sessionId });
  } catch (err) {
    console.error("[chat/session POST]", err);
    return NextResponse.json({ error: "خطأ" }, { status: 500 });
  }
}
