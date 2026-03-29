import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function PATCH(req: NextRequest) {
  const token = req.headers.get("x-admin-token");
  if (token !== (process.env.ADMIN_TOKEN ?? "shakir-admin-2024")) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id, status } = await req.json();
  if (!id || !status) return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });

  const supabase = createServerClient();
  const { error } = await supabase
    .from("booking_requests")
    .update({ status })
    .eq("id", id);

  if (error) return NextResponse.json({ error: "خطأ" }, { status: 500 });
  return NextResponse.json({ success: true });
}
