-- Session journey table (cyclic: guide → wisdom/meditation → guide → …)

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default 'test-user',
  pre_mood integer check (pre_mood between 1 and 5),
  calmness integer check (calmness between 1 and 5),
  context_tags text[] default '{}',
  guide_messages jsonb not null default '[]',
  guide_summary text,
  focus_areas text[] default '{}',
  wisdom_content text,
  wisdom_audio_url text,
  wisdom_followups text[] default '{}',
  meditation_content text,
  meditation_audio_url text,
  meditation_duration integer, -- seconds
  post_mood integer check (post_mood between 1 and 5),
  post_feeling text,
  takeaway text,
  states_visited text[] default '{}',
  created_at timestamptz default now()
);

create index if not exists idx_sessions_user_id on sessions(user_id);
create index if not exists idx_sessions_created_at on sessions(created_at desc);
