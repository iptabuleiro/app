-- IPT · dez/2026 · engrenagem do admin, métricas, programações com álbum, curtidas e comentários
-- Rodar uma vez no Supabase: SQL Editor › New query › colar tudo › Run.
create or replace function public.e_admin() returns boolean
language sql stable set search_path = public as $$ select coalesce(public.meu_papel() = 'admin', false) $$;
create or replace function public.e_membro() returns boolean
language sql stable set search_path = public as $$ select coalesce(public.meu_papel() <> 'pendente', false) $$;
create or replace function public.marca_programacao() returns boolean
language sql stable set search_path = public as $$ select coalesce(public.meu_papel() in ('lider','diacono','presbitero','pastor','admin'), false) $$;

create table if not exists public.conteudo (
  chave text primary key, valor jsonb not null,
  atualizado_por uuid default auth.uid(), atualizado_em timestamptz not null default now());
alter table public.conteudo enable row level security;
drop policy if exists conteudo_ver on public.conteudo;
create policy conteudo_ver on public.conteudo for select using (true);
drop policy if exists conteudo_admin on public.conteudo;
create policy conteudo_admin on public.conteudo for all using (public.e_admin()) with check (public.e_admin());
grant select on public.conteudo to anon, authenticated;
grant insert, update, delete on public.conteudo to authenticated;

create table if not exists public.programacoes (
  id uuid primary key default gen_random_uuid(), titulo text not null, data date not null, hora text, local text, descricao text,
  criado_por uuid default auth.uid(), criado_em timestamptz not null default now());
alter table public.programacoes enable row level security;
drop policy if exists prog_ver on public.programacoes;
create policy prog_ver on public.programacoes for select using (true);
drop policy if exists prog_marcar on public.programacoes;
create policy prog_marcar on public.programacoes for all using (public.marca_programacao()) with check (public.marca_programacao());
grant select on public.programacoes to anon, authenticated;
grant insert, update, delete on public.programacoes to authenticated;

create table if not exists public.album_midias (
  id uuid primary key default gen_random_uuid(),
  programacao_id uuid not null references public.programacoes(id) on delete cascade,
  caminho text not null, tipo text not null check (tipo in ('foto','video')),
  autor uuid not null default auth.uid(), autor_nome text, legenda text, criado_em timestamptz not null default now());
alter table public.album_midias enable row level security;
drop policy if exists alb_ver on public.album_midias;
create policy alb_ver on public.album_midias for select using (public.e_membro());
drop policy if exists alb_enviar on public.album_midias;
create policy alb_enviar on public.album_midias for insert with check (public.e_membro() and autor = auth.uid());
drop policy if exists alb_apagar on public.album_midias;
create policy alb_apagar on public.album_midias for delete using (autor = auth.uid() or public.e_admin() or public.e_conselho());
grant select, insert, delete on public.album_midias to authenticated;

create table if not exists public.pregacao_curtidas (
  pregacao text not null, user_id uuid not null default auth.uid(), criado_em timestamptz not null default now(),
  primary key (pregacao, user_id));
alter table public.pregacao_curtidas enable row level security;
drop policy if exists cur_ver on public.pregacao_curtidas;
create policy cur_ver on public.pregacao_curtidas for select using (true);
drop policy if exists cur_minha on public.pregacao_curtidas;
create policy cur_minha on public.pregacao_curtidas for insert with check (user_id = auth.uid());
drop policy if exists cur_tirar on public.pregacao_curtidas;
create policy cur_tirar on public.pregacao_curtidas for delete using (user_id = auth.uid());
grant select on public.pregacao_curtidas to anon, authenticated;
grant insert, delete on public.pregacao_curtidas to authenticated;

create table if not exists public.pregacao_comentarios (
  id uuid primary key default gen_random_uuid(), pregacao text not null, user_id uuid not null default auth.uid(),
  nome text, texto text not null check (char_length(texto) between 1 and 1000), criado_em timestamptz not null default now());
alter table public.pregacao_comentarios enable row level security;
drop policy if exists com_ver on public.pregacao_comentarios;
create policy com_ver on public.pregacao_comentarios for select using (true);
drop policy if exists com_criar on public.pregacao_comentarios;
create policy com_criar on public.pregacao_comentarios for insert with check (user_id = auth.uid());
drop policy if exists com_apagar on public.pregacao_comentarios;
create policy com_apagar on public.pregacao_comentarios for delete using (user_id = auth.uid() or public.e_admin());
grant select on public.pregacao_comentarios to anon, authenticated;
grant insert, delete on public.pregacao_comentarios to authenticated;
create index if not exists com_preg on public.pregacao_comentarios (pregacao, criado_em);

create table if not exists public.acessos (
  id bigserial primary key, aparelho text not null, sessao text not null, user_id uuid,
  tipo text not null, alvo text, detalhe jsonb, criado_em timestamptz not null default now());
alter table public.acessos enable row level security;
drop policy if exists ac_registrar on public.acessos;
create policy ac_registrar on public.acessos for insert with check (user_id is null or user_id = auth.uid());
drop policy if exists ac_admin on public.acessos;
create policy ac_admin on public.acessos for select using (public.e_admin());
drop policy if exists ac_limpar on public.acessos;
create policy ac_limpar on public.acessos for delete using (public.e_admin() and criado_em < now() - interval '360 days');
grant insert on public.acessos to anon, authenticated;
grant usage, select on sequence public.acessos_id_seq to anon, authenticated;
grant select, delete on public.acessos to authenticated;
create index if not exists ac_quando on public.acessos (criado_em desc);
create index if not exists ac_aparelho on public.acessos (aparelho, criado_em desc);

grant all on public.conteudo, public.programacoes, public.album_midias, public.pregacao_curtidas, public.pregacao_comentarios, public.acessos to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('album','album',false,52428800,array['image/jpeg','image/png','image/webp','image/heic','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site','site',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists album_ver on storage.objects;
create policy album_ver on storage.objects for select to authenticated using (bucket_id='album' and public.e_membro());
drop policy if exists album_enviar on storage.objects;
create policy album_enviar on storage.objects for insert to authenticated with check (bucket_id='album' and public.e_membro() and (storage.foldername(name))[2] = auth.uid()::text);
drop policy if exists album_apagar on storage.objects;
create policy album_apagar on storage.objects for delete to authenticated using (bucket_id='album' and ((storage.foldername(name))[2] = auth.uid()::text or public.e_admin() or public.e_conselho()));
drop policy if exists site_admin on storage.objects;
create policy site_admin on storage.objects for insert to authenticated with check (bucket_id='site' and public.e_admin());
drop policy if exists site_admin_trocar on storage.objects;
create policy site_admin_trocar on storage.objects for update to authenticated using (bucket_id='site' and public.e_admin());

-- ===== Pregações lançadas pelo app (gravadas ou enviadas) =====
create or replace function public.pode_lancar() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select papel = 'admin' or (papel <> 'pendente' and coalesce(ministerio,'') ~* 'comunica') from public.perfis where id = auth.uid()), false)
$$;
create table if not exists public.pregacoes (
  id uuid primary key default gen_random_uuid(),
  titulo text not null, referencia text, serie text, pregador text, data date not null default current_date,
  duracao int, partes text[] not null default '{}', youtube text, publicada boolean not null default true,
  criado_por uuid default auth.uid(), criado_em timestamptz not null default now());
alter table public.pregacoes enable row level security;
drop policy if exists preg_ver on public.pregacoes;
create policy preg_ver on public.pregacoes for select using (publicada or public.pode_lancar());
drop policy if exists preg_lancar on public.pregacoes;
create policy preg_lancar on public.pregacoes for all using (public.pode_lancar()) with check (public.pode_lancar());
grant select on public.pregacoes to anon, authenticated;
grant insert, update, delete on public.pregacoes to authenticated;
grant all on public.pregacoes to service_role;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pregacoes','pregacoes',true,52428800,array['audio/webm','audio/ogg','audio/mp4','audio/x-m4a','audio/m4a','audio/aac','audio/mpeg','audio/mp3','video/webm'])
on conflict (id) do update set file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types, public=true;
drop policy if exists preg_audio_enviar on storage.objects;
create policy preg_audio_enviar on storage.objects for insert to authenticated with check (bucket_id='pregacoes' and public.pode_lancar());
drop policy if exists preg_audio_apagar on storage.objects;
create policy preg_audio_apagar on storage.objects for delete to authenticated using (bucket_id='pregacoes' and public.pode_lancar());
