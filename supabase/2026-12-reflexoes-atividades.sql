-- Reflexões (textos de irmãos da IPT) e PDFs de atividades no bucket "site".
-- Qualquer membro envia para revisão; pastor e presbíteros publicam direto e revisam os textos enviados.

create table if not exists public.reflexoes (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(titulo) between 3 and 140),
  referencia text check (referencia is null or char_length(referencia) <= 80),
  texto text not null check (char_length(texto) between 20 and 20000),
  autor uuid default auth.uid() references auth.users(id) on delete set null,
  autor_nome text not null check (char_length(autor_nome) between 2 and 80),
  autor_cargo text check (autor_cargo is null or autor_cargo in ('Pr.','Presb.','Diác.')),
  status text not null default 'pendente' check (status in ('pendente','publicada','devolvida')),
  nota_revisao text check (nota_revisao is null or char_length(nota_revisao) <= 1000),
  revisado_por text,
  criado_em timestamptz not null default now(),
  publicado_em timestamptz
);
create index if not exists reflexoes_status_idx on public.reflexoes (status, publicado_em desc);

alter table public.reflexoes enable row level security;

drop policy if exists reflexoes_ler on public.reflexoes;
create policy reflexoes_ler on public.reflexoes for select
  using (status = 'publicada' or autor = auth.uid() or public.e_conselho());

drop policy if exists reflexoes_enviar on public.reflexoes;
create policy reflexoes_enviar on public.reflexoes for insert to authenticated
  with check (public.e_membro() and autor = auth.uid() and (status = 'pendente' or public.e_conselho()));

drop policy if exists reflexoes_conselho_editar on public.reflexoes;
create policy reflexoes_conselho_editar on public.reflexoes for update to authenticated
  using (public.e_conselho()) with check (public.e_conselho());

drop policy if exists reflexoes_autor_editar on public.reflexoes;
create policy reflexoes_autor_editar on public.reflexoes for update to authenticated
  using (autor = auth.uid() and status in ('pendente','devolvida'))
  with check (autor = auth.uid() and status = 'pendente');

drop policy if exists reflexoes_apagar on public.reflexoes;
create policy reflexoes_apagar on public.reflexoes for delete to authenticated
  using (public.e_conselho() or (autor = auth.uid() and status <> 'publicada'));

-- data de publicação e proteção dos campos de revisão
create or replace function public.reflexoes_antes() returns trigger
language plpgsql set search_path = public as $$
begin
  if not public.e_conselho() then
    new.revisado_por := case when tg_op = 'UPDATE' then old.revisado_por else null end;
    new.nota_revisao := case when tg_op = 'UPDATE' then old.nota_revisao else null end;
    new.autor_cargo := case when tg_op = 'UPDATE' then old.autor_cargo when public.meu_papel()::text = 'diacono' then 'Diác.' else null end;
    if tg_op = 'UPDATE' then new.autor := old.autor; new.autor_nome := old.autor_nome; end if;
  end if;
  if new.status = 'publicada' and (tg_op = 'INSERT' or old.status <> 'publicada') then
    new.publicado_em := now();
  end if;
  return new;
end $$;
drop trigger if exists reflexoes_antes on public.reflexoes;
create trigger reflexoes_antes before insert or update on public.reflexoes
  for each row execute function public.reflexoes_antes();

-- PDFs das atividades das crianças no bucket público "site"
update storage.buckets
  set allowed_mime_types = array['image/jpeg','image/png','image/webp','application/pdf']
  where id = 'site';

grant select, insert, update, delete on public.reflexoes to authenticated, service_role;
grant select on public.reflexoes to anon;
