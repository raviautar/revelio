-- Revelio database schema
-- Run this against your Supabase instance

-- Generic test user ID (used before auth is wired up)
-- UUID: 00000000-0000-0000-0000-000000000001

-- Check-in sessions
create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default 'test-user',
  mood integer not null check (mood between 1 and 5),
  context_tags text[] default '{}',
  session_type text check (session_type in ('quick', 'deep')),
  messages jsonb not null default '[]',
  summary text,
  created_at timestamptz default now()
);

-- Digested memories (markdown)
create table if not exists user_memories (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default 'test-user',
  content text not null,
  source_checkin_id uuid references checkins(id) on delete set null,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists idx_checkins_user_id on checkins(user_id);
create index if not exists idx_checkins_created_at on checkins(created_at desc);
create index if not exists idx_user_memories_user_id on user_memories(user_id);
create index if not exists idx_user_memories_created_at on user_memories(created_at desc);
