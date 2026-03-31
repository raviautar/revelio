-- Public bucket for session TTS (URLs stored on sessions.wisdom_audio_url)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'session-media',
  'session-media',
  true,
  52428800,
  array['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/webm', 'audio/wav', 'audio/L16', 'audio/pcm']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "session_media_public_read" on storage.objects;

create policy "session_media_public_read"
on storage.objects for select
to public
using (bucket_id = 'session-media');
