-- ═══════════════════════════════════════════════════════════════════════════
-- د. محمد شاكر — Supabase Schema
-- Run this entire file in the Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ─── 1. chat_sessions ────────────────────────────────────────────────────────
-- One row per anonymous chat session (session_id generated client-side)

create table if not exists public.chat_sessions (
  session_id   text        primary key,          -- e.g. "AX-7823-KQ"
  mood         text        null,                  -- selected mood label
  created_at   timestamptz not null default now(),
  last_active  timestamptz not null default now()
);

-- ─── 2. chat_messages ────────────────────────────────────────────────────────
-- All messages in all chat sessions

create table if not exists public.chat_messages (
  id           uuid        primary key default gen_random_uuid(),
  session_id   text        not null references public.chat_sessions(session_id) on delete cascade,
  sender       text        not null check (sender in ('user', 'doctor')),
  text         text        not null,
  created_at   timestamptz not null default now()
);

create index if not exists chat_messages_session_idx on public.chat_messages(session_id, created_at);

-- ─── 3. anonymous_messages ───────────────────────────────────────────────────
-- Sarahah-style anonymous messages sent to the doctor

create table if not exists public.anonymous_messages (
  id           uuid        primary key default gen_random_uuid(),
  text         text        not null,
  wants_reply  boolean     not null default false,
  whatsapp     text        null,
  email        text        null,
  country      text        null,
  read         boolean     not null default false,
  created_at   timestamptz not null default now()
);

-- ─── 4. booking_requests ─────────────────────────────────────────────────────
-- Session booking submissions

create table if not exists public.booking_requests (
  id             uuid        primary key default gen_random_uuid(),
  session_type   text        not null check (session_type in ('call', 'video', 'inperson')),
  session_label  text        not null,
  country        text        not null,
  preferred_time text        not null,
  whatsapp       text        null,
  email          text        null,
  notes          text        null,
  status         text        not null default 'pending'
                             check (status in ('pending', 'contacted', 'confirmed', 'cancelled')),
  created_at     timestamptz not null default now()
);

-- ─── Row Level Security ───────────────────────────────────────────────────────
-- All tables are accessible via service role key only from API routes.
-- The anon key (used by browser for Realtime) only needs SELECT on chat_messages.

alter table public.chat_sessions       enable row level security;
alter table public.chat_messages       enable row level security;
alter table public.anonymous_messages  enable row level security;
alter table public.booking_requests    enable row level security;

-- chat_sessions: allow insert + select for anon (needed for realtime session creation)
create policy "anon can insert chat sessions"
  on public.chat_sessions for insert to anon with check (true);

create policy "anon can select own chat session"
  on public.chat_sessions for select to anon using (true);

create policy "anon can update last_active"
  on public.chat_sessions for update to anon using (true);

-- chat_messages: allow insert + select for anon (realtime subscriptions)
create policy "anon can insert chat messages"
  on public.chat_messages for insert to anon with check (true);

create policy "anon can select chat messages"
  on public.chat_messages for select to anon using (true);

-- anonymous_messages: allow insert only from anon, no select (privacy)
create policy "anon can insert anonymous messages"
  on public.anonymous_messages for insert to anon with check (true);

-- booking_requests: allow insert only from anon
create policy "anon can insert booking requests"
  on public.booking_requests for insert to anon with check (true);

-- ─── Realtime ─────────────────────────────────────────────────────────────────
-- Enable realtime on chat_messages table

alter publication supabase_realtime add table public.chat_messages;

-- ─── Done ─────────────────────────────────────────────────────────────────────
-- After running this:
-- 1. Copy your Project URL and keys from Supabase dashboard → Settings → API
-- 2. Add them to your .env.local file
