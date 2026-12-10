-- Várias funções por pessoa + Comissão da reforma
alter table public.perfis add column if not exists funcoes text[] not null default '{}';

create or replace function public.tem_papel(variadic ps text[])
returns boolean language sql stable security definer set search_path to 'public' as $$
  select coalesce((select papel::text = any(ps) or funcoes && ps from public.perfis where id = auth.uid()), false)
$$;
grant execute on function public.tem_papel(text[]) to authenticated, anon;

create or replace function public.e_admin() returns boolean language sql stable set search_path to 'public'
as $$ select public.tem_papel('admin') $$;
create or replace function public.e_conselho() returns boolean language sql stable set search_path to 'public'
as $$ select public.tem_papel('presbitero','pastor','admin') $$;
create or replace function public.e_lideranca() returns boolean language sql stable set search_path to 'public'
as $$ select public.tem_papel('diacono','presbitero','pastor','admin') $$;
create or replace function public.e_financas() returns boolean language sql stable set search_path to 'public'
as $$ select public.tem_papel('tesoureiro','presbitero','pastor','admin') $$;
create or replace function public.marca_programacao() returns boolean language sql stable set search_path to 'public'
as $$ select public.tem_papel('lider','diacono','presbitero','pastor','admin') $$;
create or replace function public.e_obra() returns boolean language sql stable set search_path to 'public'
as $$ select public.tem_papel('obra','admin') $$;

drop policy if exists servir_ler on public.servir;
create policy servir_ler on public.servir for select using (public.e_lideranca() or public.tem_papel('lider'));
drop policy if exists servir_editar on public.servir;
create policy servir_editar on public.servir for update using (public.e_lideranca() or public.tem_papel('lider'));
drop policy if exists insc_ler on public.inscricoes;
create policy insc_ler on public.inscricoes for select using (public.e_lideranca() or public.tem_papel('lider'));

drop policy if exists conteudo_obra on public.conteudo;
create policy conteudo_obra on public.conteudo for all
  using (public.e_obra() and chave = 'obra') with check (public.e_obra() and chave = 'obra');

drop policy if exists site_obra_enviar on storage.objects;
create policy site_obra_enviar on storage.objects for insert to authenticated
  with check (bucket_id = 'site' and (storage.foldername(name))[1] = 'obra' and public.e_obra());
drop policy if exists site_obra_trocar on storage.objects;
create policy site_obra_trocar on storage.objects for update to authenticated
  using (bucket_id = 'site' and (storage.foldername(name))[1] = 'obra' and public.e_obra());
