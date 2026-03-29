# Supabase Setup Guide — د. محمد شاكر

## Step 1: Create a Supabase project

1. Go to https://supabase.com and sign in
2. Click **New project**
3. Choose a name, strong DB password, and region closest to your users (e.g. Frankfurt for Arab users)
4. Wait ~2 minutes for the project to spin up

## Step 2: Run the database schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New query**
3. Paste the entire contents of `supabase/schema.sql`
4. Click **Run**

You should see 4 tables created: `chat_sessions`, `chat_messages`, `anonymous_messages`, `booking_requests`

## Step 3: Get your API keys

Go to **Settings → API** and copy:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **service_role / secret key** → `SUPABASE_SERVICE_ROLE_KEY` (never expose this client-side)

## Step 4: Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in all values.

## Step 5: Enable Realtime

In Supabase dashboard → **Database → Replication**:
- Make sure `chat_messages` table is enabled for realtime

(The schema.sql already runs `alter publication supabase_realtime add table public.chat_messages` — this just confirms it's active)

## Step 6: Install and run

```bash
npm install
npm run dev
```

## Architecture

| Feature | How |
|---|---|
| Chat messages | Saved via `/api/chat/messages` (server route) + Supabase Realtime for live updates |
| Chat sessions | Upserted via `/api/chat/session` on start/reconnect |
| Anonymous messages | Saved via `/api/messages` |
| Booking requests | Saved via `/api/bookings` + email notification |
| Admin dashboard | `/admin` (messages) and `/admin/bookings` (bookings) |
| Privacy | No auth, no user accounts, session IDs are random |

## Admin access

- Messages: http://localhost:3000/admin
- Bookings: http://localhost:3000/admin/bookings
- Default token: `shakir-admin-2024` (change in `.env.local`)

## Deployment (Vercel)

1. Push to GitHub
2. Import project in Vercel
3. Add all env vars in Vercel → Settings → Environment Variables
4. Deploy

> Note: The old `data/messages.json` and `data/bookings.json` files are no longer used. All data goes to Supabase.
