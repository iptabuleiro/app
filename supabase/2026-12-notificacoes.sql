-- Notificações do app (Web Push).
-- Fila "notificacoes": cada linha nova chama a função "push", que envia para todos os aparelhos inscritos.
-- O segredo que a função confere fica no Vault (nome: push_segredo), criado à parte, fora deste arquivo.

create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.push_inscricoes (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  ua text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.push_inscricoes enable row level security; -- só a função (service role) lê e grava

create table if not exists public.notificacoes (
  id bigserial primary key,
  chave text unique,
  tipo text,
  titulo text not null check (char_length(titulo) between 2 and 120),
  corpo text check (corpo is null or char_length(corpo) <= 400),
  url text,
  criado_por uuid default auth.uid(),
  criado_em timestamptz not null default now(),
  enviada_em timestamptz,
  enviados int
);
alter table public.notificacoes enable row level security;
drop policy if exists notificacoes_ler on public.notificacoes;
create policy notificacoes_ler on public.notificacoes for select using (true);
drop policy if exists notificacoes_aviso on public.notificacoes;
create policy notificacoes_aviso on public.notificacoes for insert to authenticated
  with check ((public.e_admin() or public.e_conselho()) and tipo = 'aviso');

-- chaves do Web Push (no Vault: vapid_publica, vapid_privada, push_segredo), só para a função de envio
create or replace function public.push_config() returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object(
    'pub', (select decrypted_secret from vault.decrypted_secrets where name = 'vapid_publica'),
    'priv', (select decrypted_secret from vault.decrypted_secrets where name = 'vapid_privada'),
    'segredo', (select decrypted_secret from vault.decrypted_secrets where name = 'push_segredo'));
$$;
revoke all on function public.push_config() from public, anon, authenticated;
grant execute on function public.push_config() to service_role;

-- chama a função de envio
create or replace function public.push_chamar(corpo jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare s text;
begin
  select decrypted_secret into s from vault.decrypted_secrets where name = 'push_segredo';
  if s is null then return; end if;
  perform net.http_post(
    url := 'https://ejvyiwmleylhiqoufqts.supabase.co/functions/v1/push',
    body := corpo,
    headers := jsonb_build_object('content-type','application/json','x-segredo', s),
    timeout_milliseconds := 20000);
end $$;
revoke all on function public.push_chamar(jsonb) from public, anon, authenticated;

create or replace function public.notificacoes_enviar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.push_chamar(jsonb_build_object('acao','enviar','id', new.id));
  return null;
end $$;
drop trigger if exists notificacoes_enviar on public.notificacoes;
create trigger notificacoes_enviar after insert on public.notificacoes
  for each row execute function public.notificacoes_enviar();

-- põe na fila sem repetir
create or replace function public.notificar(p_chave text, p_tipo text, p_titulo text, p_corpo text, p_url text) returns void
language sql security definer set search_path = public as $$
  insert into public.notificacoes (chave, tipo, titulo, corpo, url, criado_por)
  values (p_chave, p_tipo, left(p_titulo,120), left(p_corpo,400), p_url, null)
  on conflict (chave) do nothing;
$$;
revoke all on function public.notificar(text,text,text,text,text) from public, anon, authenticated;

-- reflexão publicada
create or replace function public.notif_reflexao() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'publicada' and (tg_op = 'INSERT' or old.status is distinct from 'publicada') then
    perform public.notificar('refl:'||new.id, 'reflexao', 'Nova reflexão',
      new.titulo||' · '||coalesce(new.autor_cargo||' ','')||new.autor_nome, './#reflexao/'||new.id);
  end if;
  return null;
end $$;
drop trigger if exists notif_reflexao on public.reflexoes;
create trigger notif_reflexao after insert or update of status on public.reflexoes
  for each row execute function public.notif_reflexao();

-- pregação lançada no app
create or replace function public.notif_pregacao() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.publicada is distinct from false and (tg_op = 'INSERT' or old.publicada is false) then
    perform public.notificar('preg:'||new.id, 'pregacao', 'Nova pregação',
      new.titulo||coalesce(' · '||new.referencia,''), './#ouvir');
  end if;
  return null;
end $$;
drop trigger if exists notif_pregacao on public.pregacoes;
create trigger notif_pregacao after insert or update of publicada on public.pregacoes
  for each row execute function public.notif_pregacao();

-- programação nova ou alterada
create or replace function public.notif_programacao() returns trigger
language plpgsql security definer set search_path = public as $$
declare q text := to_char(new.data,'DD/MM')||coalesce(' · '||left(new.hora::text,5),'')||coalesce(' · '||new.local,'');
begin
  if tg_op = 'INSERT' then
    perform public.notificar('prog:'||new.id, 'programacao', 'Nova programação', new.titulo||' · '||q, './#album/'||new.id);
  elsif (new.data, new.hora, new.local, new.titulo) is distinct from (old.data, old.hora, old.local, old.titulo) then
    perform public.notificar('prog:'||new.id||':'||extract(epoch from now())::bigint, 'programacao', 'Programação atualizada', new.titulo||' · '||q, './#album/'||new.id);
  end if;
  return null;
end $$;
drop trigger if exists notif_programacao on public.programacoes;
create trigger notif_programacao after insert or update on public.programacoes
  for each row execute function public.notif_programacao();

-- oficinas e sábados do De Graça (editados na engrenagem)
create or replace function public.notif_conteudo() returns trigger
language plpgsql security definer set search_path = public as $$
declare x jsonb; d text; velho jsonb := case when tg_op = 'UPDATE' then old.valor else '{}'::jsonb end;
begin
  if new.chave = 'oficinas' then
    for x in select * from jsonb_array_elements(coalesce(new.valor->'lista','[]'::jsonb)) loop
      if not exists (select 1 from jsonb_array_elements(coalesce(velho->'lista','[]'::jsonb)) o where o->>'id' = x->>'id') then
        perform public.notificar('of:'||(x->>'id'), 'oficina', 'Nova oficina na IPT',
          (x->>'nome')||coalesce(' · '||nullif(x->>'quando',''),'')||'. Inscrições abertas no app.', './#servir');
      end if;
    end loop;
  elsif new.chave = 'degraca' then
    for d in select jsonb_array_elements_text(coalesce(new.valor->'sabados','[]'::jsonb)) loop
      if d >= to_char(now() at time zone 'America/Maceio','YYYY-MM-DD')
         and not (coalesce(velho->'sabados','[]'::jsonb) ? d) then
        perform public.notificar('dg:'||d, 'degraca', 'De Graça marcado',
          'Sábado, '||to_char(d::date,'DD/MM')||'. Agende seu atendimento pelo app.', './#servir');
      end if;
    end loop;
  end if;
  return null;
end $$;
drop trigger if exists notif_conteudo on public.conteudo;
create trigger notif_conteudo after insert or update of valor on public.conteudo
  for each row execute function public.notif_conteudo();

-- pastor e presbíteros também abrem oficinas e marcam o De Graça (a partir dos voluntários do painel)
drop policy if exists conteudo_conselho_servir on public.conteudo;
create policy conteudo_conselho_servir on public.conteudo for all to authenticated
  using (public.e_conselho() and chave in ('oficinas','degraca','atividades'))
  with check (public.e_conselho() and chave in ('oficinas','degraca','atividades'));

-- calendário oficial da IPB (avisa no dia, às 8h de Maceió)
create table if not exists public.calendario (
  id serial primary key,
  data date not null,
  fim date,
  titulo text not null,
  unique (data, titulo)
);
alter table public.calendario enable row level security;
drop policy if exists calendario_ler on public.calendario;
create policy calendario_ler on public.calendario for select using (true);

insert into public.calendario (data, fim, titulo) values
 ('2027-01-03','2027-01-09','Semana Mundial de Oração'),
 ('2027-02-07',null,'Dia do Homem Presbiteriano'),
 ('2027-02-14',null,'Dia da Mulher Presbiteriana'),
 ('2027-02-14',null,'Dia do Capelão Presbiteriano'),
 ('2027-03-10',null,'Primeiro Culto Protestante no Brasil'),
 ('2027-03-11',null,'Dia da Educação Cristã'),
 ('2027-03-26',null,'Dia da Paixão de Cristo'),
 ('2027-03-27',null,'Dia da Casa Editora Presbiteriana'),
 ('2027-03-28',null,'Páscoa'),
 ('2027-05-02',null,'Dia do Músico Presbiteriano'),
 ('2027-05-09',null,'Dia das Mães'),
 ('2027-05-16',null,'Dia do Jovem Presbiteriano'),
 ('2027-06-10',null,'Instalada a Sociedade Bíblica do Brasil'),
 ('2027-07-01','2027-07-31','Mês dos Pastores Jubilados e Viúvas de Pastores'),
 ('2027-07-09',null,'Dia do Diácono Presbiteriano'),
 ('2027-07-25',null,'Dia do Adolescente Presbiteriano'),
 ('2027-08-01',null,'Dia do Presbítero Presbiteriano'),
 ('2027-08-02',null,'Dia do Doador de Sangue Presbiteriano'),
 ('2027-08-08',null,'Dia dos Pais'),
 ('2027-08-12',null,'Dia do Presbiterianismo Nacional e Dia das Missões'),
 ('2027-09-01','2027-09-30','Mês de aniversário do jornal Brasil Presbiteriano'),
 ('2027-09-08',null,'Dia dos Seminários e Seminaristas'),
 ('2027-09-19',null,'Dia da Escola Dominical'),
 ('2027-10-11',null,'Dia da SAF em Revista'),
 ('2027-10-12',null,'Dia das Crianças e Dia Nacional das Crianças Presbiterianas'),
 ('2027-10-17',null,'Dia do Professor da Escola Bíblica Dominical'),
 ('2027-10-31',null,'Dia da Reforma Protestante'),
 ('2027-11-05',null,'O Imprensa Evangélica circula pela primeira vez'),
 ('2027-11-11',null,'Dia Nacional da SAF'),
 ('2027-11-25',null,'Dia Nacional da UPH'),
 ('2027-11-25',null,'Dia Nacional de Ação de Graças'),
 ('2027-11-30',null,'Dia do Teólogo'),
 ('2027-12-08',null,'Dia Nacional da Família'),
 ('2027-12-12',null,'Dia da Bíblia'),
 ('2027-12-12',null,'Dia da Esposa do Pastor Presbiteriano'),
 ('2027-12-17',null,'Dia do Pastor Presbiteriano'),
 ('2027-12-25',null,'Natal'),
 ('2027-12-31',null,'Ano Novo')
on conflict do nothing;

create or replace function public.notif_calendario_hoje() returns void
language plpgsql security definer set search_path = public as $$
declare h date := (now() at time zone 'America/Maceio')::date; c record; t text;
begin
  select string_agg(titulo, ' · ' order by id) into t from public.calendario where data = h;
  if t is not null then
    perform public.notificar('cal:'||h, 'calendario', 'Hoje no calendário da IPB', t, './#mural');
  end if;
end $$;
revoke all on function public.notif_calendario_hoje() from public, anon, authenticated;

-- agendamentos (UTC): 11h05 = 8h05 em Maceió; podcast a cada 3 horas
select cron.unschedule(jobid) from cron.job where jobname in ('ipt-calendario','ipt-podcast');
select cron.schedule('ipt-calendario', '5 11 * * *', $$select public.notif_calendario_hoje()$$);
select cron.schedule('ipt-podcast', '17 */3 * * *', $$select public.push_chamar('{"acao":"podcast"}'::jsonb)$$);

-- permissões das tabelas novas (sem elas a API recusa com "permission denied")
grant select, insert, update, delete on public.push_inscricoes to service_role;
grant select, insert, update, delete on public.notificacoes to service_role;
grant select, insert on public.notificacoes to authenticated;
grant select on public.notificacoes to anon;
grant usage, select on sequence public.notificacoes_id_seq to authenticated, service_role;
grant select on public.calendario to anon, authenticated, service_role;
