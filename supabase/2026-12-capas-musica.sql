-- IPT · capas das pregações e líder de música também lança pregações
alter table public.pregacoes add column if not exists capa text;
create or replace function public.pode_lancar() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select papel = 'admin' or (papel <> 'pendente' and coalesce(ministerio,'') ~* '(comunica|m[uú]sica|louvor)') from public.perfis where id = auth.uid()), false)
$$;
update storage.buckets set allowed_mime_types = array['audio/webm','audio/ogg','audio/mp4','audio/x-m4a','audio/m4a','audio/aac','audio/mpeg','audio/mp3','video/webm','image/jpeg','image/png','image/webp']
where id = 'pregacoes';
