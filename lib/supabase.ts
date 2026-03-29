import { createClient } from "@supabase/supabase-js";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Database = {
  public: {
    Tables: {
      chat_sessions: {
        Row: ChatSession;
        Insert: Omit<ChatSession, "created_at">;
      };
      chat_messages: {
        Row: ChatMessage;
        Insert: Omit<ChatMessage, "id" | "created_at">;
      };
      anonymous_messages: {
        Row: AnonMessage;
        Insert: Omit<AnonMessage, "id" | "created_at">;
      };
      booking_requests: {
        Row: BookingRequest;
        Insert: Omit<BookingRequest, "id" | "created_at">;
      };
    };
  };
};

export interface ChatSession {
  session_id: string;       // AX-XXXX-KQ format, PK
  mood: string | null;
  created_at: string;
  last_active: string;
}

export interface ChatMessage {
  id: string;               // uuid
  session_id: string;
  sender: "user" | "doctor";
  text: string;
  created_at: string;
}

export interface AnonMessage {
  id: string;               // uuid
  text: string;
  wants_reply: boolean;
  whatsapp: string | null;
  email: string | null;
  country: string | null;
  read: boolean;
  created_at: string;
}

export interface BookingRequest {
  id: string;               // uuid
  session_type: "call" | "video" | "inperson";
  session_label: string;
  country: string;
  preferred_time: string;
  whatsapp: string | null;
  email: string | null;
  notes: string | null;
  status: "pending" | "contacted" | "confirmed" | "cancelled";
  created_at: string;
}

// ─── Server client (API routes — uses service role key) ───────────────────────

export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY"
    );
  }

  return createClient<Database>(url, key, {
    auth: { persistSession: false },
  });
}

// ─── Browser client (realtime — uses anon key) ────────────────────────────────

let browserClient: ReturnType<typeof createClient<Database>> | null = null;

export function getSupabaseBrowser() {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );
  }

  browserClient = createClient<Database>(url, key, {
    auth: { persistSession: false },
    realtime: { params: { eventsPerSecond: 10 } },
  });

  return browserClient;
}
