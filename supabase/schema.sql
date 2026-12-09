-- =====================================================================
-- App IPT · Banco de dados (Supabase / PostgreSQL)
-- Já aplicado no projeto ipt-app (São Paulo). Se precisar rodar de novo: SQL Editor › New query › Run.
-- Pode rodar de novo sem problema (usa "if not exists").
-- =====================================================================

-- ---------- Papéis ----------
-- membro     : qualquer pessoa logada
-- lider      : líder de ministério (vê o que é da sua equipe)
-- diacono    : vê nomes e contatos para o cuidado e a diaconia
-- presbitero : Conselho (vê o rol completo, oração, visitas)
-- pastor     : Conselho
-- admin      : quem administra o app
do $$ begin
  create type papel_t as enum ('membro','lider','diacono','presbitero','pastor','admin');
exception when duplicate_object then null; end $$;

create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  nome text,
  papel papel_t not null default 'membro',
  ministerio text,                       -- se for líder: 'Música', 'Comunicação'...
  criado_em timestamptz not null default now()
);

-- cria o perfil sozinho quando alguém entra pela primeira vez
create or replace function public.novo_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfis (id, email) values (new.id, new.email) on conflict do nothing;
  return new;
end $$;
drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.novo_usuario();

-- funções de apoio às regras de acesso
create or replace function public.meu_papel() returns papel_t
language sql stable security definer set search_path = public as $$
  select papel from public.perfis where id = auth.uid()
$$;
create or replace function public.e_lideranca() returns boolean
language sql stable set search_path = public as $$ select coalesce(public.meu_papel() in ('diacono','presbitero','pastor','admin'), false) $$;
create or replace function public.e_conselho() returns boolean
language sql stable set search_path = public as $$ select coalesce(public.meu_papel() in ('presbitero','pastor','admin'), false) $$;

-- ---------- Rol de membros ----------
create table if not exists public.membros (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  nome text not null,
  foto_path text,
  cpf text,
  nascimento date,
  naturalidade text,
  estado_civil text,
  escolaridade text,
  profissao text,
  whatsapp text,
  email text,
  cep text, bairro text, endereco text,
  situacao text not null default 'comungante'
    check (situacao in ('comungante','nao_comungante','frequentador','visitante')),
  admissao_tipo text, admissao_data date, origem text,
  batismo_data date, batismo_igreja text, profissao_fe_data date,
  conjuge text, casamento_data date,
  lider_de text,                          -- ministério que lidera
  pg boolean not null default false,      -- participa de um PG
  trilha jsonb,                           -- passos da trilha do visitante
  conferido boolean not null default false,   -- conferido pelo Conselho
  consentimento_em timestamptz,
  consentimento_versao text,
  ultimo_contato timestamptz,
  proximo_contato date,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create table if not exists public.filhos (
  id uuid primary key default gen_random_uuid(),
  responsavel_id uuid not null references public.membros(id) on delete cascade,
  nome text not null,
  nascimento date,
  batizado text check (batizado in ('sim','nao','nao_sei')),
  criado_em timestamptz not null default now()
);

-- ---------- Cuidado pastoral ----------
create table if not exists public.contatos (
  id uuid primary key default gen_random_uuid(),
  membro_id uuid not null references public.membros(id) on delete cascade,
  autor uuid references auth.users(id) default auth.uid(),
  canal text not null,                    -- WhatsApp, Ligação, Visita, Conversa na igreja
  nota text,
  proximo_em date,
  criado_em timestamptz not null default now()
);
create table if not exists public.motivos_oracao (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  whatsapp text,
  texto text not null,
  compartilhar text not null default 'nao' check (compartilhar in ('nao','anonimo','nome')),
  orado boolean not null default false,
  criado_em timestamptz not null default now()
);
create table if not exists public.pedidos_visita (
  id uuid primary key default gen_random_uuid(),
  nome text not null, whatsapp text not null, endereco text not null,
  dias text[], turnos text[], motivo text,
  status text not null default 'novo' check (status in ('novo','combinada','feita')),
  criado_em timestamptz not null default now()
);

-- ---------- Servir e inscrições ----------
create table if not exists public.servir (
  id uuid primary key default gen_random_uuid(),
  nome text not null, whatsapp text not null, email text,
  frente text, igreja text, disponibilidade jsonb, sobre text,
  status text not null default 'novo' check (status in ('novo','conversando','servindo')),
  criado_em timestamptz not null default now()
);
create table if not exists public.inscricoes (
  id uuid primary key default gen_random_uuid(),
  tipo text not null,                     -- 'oficina', 'de_graca', 'criancas'
  atividade text,
  nome text not null, whatsapp text not null,
  dados jsonb,                            -- campos próprios de cada atividade
  criado_em timestamptz not null default now()
);

-- ---------- Mural e culto em família ----------
create table if not exists public.avisos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null, texto text, link text,
  ativo boolean not null default true,
  autor uuid references auth.users(id) default auth.uid(),
  criado_em timestamptz not null default now()
);
create table if not exists public.musicas_semana (
  semana date primary key,                -- segunda-feira da semana
  fixacao text, preparacao text
);

alter table public.membros add column if not exists pg boolean not null default false;
alter table public.membros add column if not exists trilha jsonb;

-- =====================================================================
-- Regras de acesso (RLS): ninguém vê nada além do que deve
-- =====================================================================
alter table public.perfis enable row level security;
alter table public.membros enable row level security;
alter table public.filhos enable row level security;
alter table public.contatos enable row level security;
alter table public.motivos_oracao enable row level security;
alter table public.pedidos_visita enable row level security;
alter table public.servir enable row level security;
alter table public.inscricoes enable row level security;
alter table public.avisos enable row level security;
alter table public.musicas_semana enable row level security;

-- perfis: cada um vê o seu; o Conselho vê e define papéis
drop policy if exists perfis_ver on public.perfis;
create policy perfis_ver on public.perfis for select using (id = auth.uid() or public.e_lideranca());
drop policy if exists perfis_editar on public.perfis;
create policy perfis_editar on public.perfis for update using (public.e_conselho());

-- rol: o membro vê e edita o próprio cadastro; o Conselho vê e edita todos
drop policy if exists membros_ver on public.membros;
create policy membros_ver on public.membros for select using (user_id = auth.uid() or public.e_conselho());
drop policy if exists membros_criar on public.membros;
create policy membros_criar on public.membros for insert with check (user_id = auth.uid() or public.e_conselho());
drop policy if exists membros_editar on public.membros;
create policy membros_editar on public.membros for update using (user_id = auth.uid() or public.e_conselho());
drop policy if exists membros_apagar on public.membros;
create policy membros_apagar on public.membros for delete using (public.e_conselho());
-- o membro não pode se marcar como "conferido" nem mudar o próprio papel de líder
create or replace function public.protege_membro() returns trigger language plpgsql set search_path = public as $$
begin
  if not public.e_conselho() then
    new.conferido := false;
    if tg_op = 'UPDATE' then new.lider_de := old.lider_de; new.situacao := old.situacao; end if;
  end if;
  new.atualizado_em := now();
  return new;
end $$;
drop trigger if exists protege_membro on public.membros;
create trigger protege_membro before insert or update on public.membros
  for each row execute function public.protege_membro();

-- diáconos e líderes: só nome, situação e contato (sem CPF, datas, endereço)
create or replace view public.pessoas_cuidado as
  select id, nome, situacao, whatsapp, lider_de, ultimo_contato, proximo_contato, foto_path
  from public.membros where public.e_lideranca();

-- filhos: seguem o responsável
drop policy if exists filhos_tudo on public.filhos;
create policy filhos_tudo on public.filhos for all
  using (public.e_conselho() or exists (select 1 from public.membros m where m.id = responsavel_id and m.user_id = auth.uid()))
  with check (public.e_conselho() or exists (select 1 from public.membros m where m.id = responsavel_id and m.user_id = auth.uid()));

-- contatos pastorais: só a liderança
drop policy if exists contatos_tudo on public.contatos;
create policy contatos_tudo on public.contatos for all using (public.e_lideranca()) with check (public.e_lideranca());

-- motivos de oração: qualquer pessoa envia; só pastor e presbíteros leem
drop policy if exists oracao_enviar on public.motivos_oracao;
create policy oracao_enviar on public.motivos_oracao for insert to anon, authenticated with check (true);
drop policy if exists oracao_ler on public.motivos_oracao;
create policy oracao_ler on public.motivos_oracao for select using (public.e_conselho());
drop policy if exists oracao_marcar on public.motivos_oracao;
create policy oracao_marcar on public.motivos_oracao for update using (public.e_conselho());

-- pedidos de visita: qualquer pessoa pede; o Conselho acompanha
drop policy if exists visita_enviar on public.pedidos_visita;
create policy visita_enviar on public.pedidos_visita for insert to anon, authenticated with check (true);
drop policy if exists visita_ler on public.pedidos_visita;
create policy visita_ler on public.pedidos_visita for select using (public.e_conselho());
drop policy if exists visita_editar on public.pedidos_visita;
create policy visita_editar on public.pedidos_visita for update using (public.e_conselho());

-- servir e inscrições: qualquer pessoa se cadastra; a liderança vê
drop policy if exists servir_enviar on public.servir;
create policy servir_enviar on public.servir for insert to anon, authenticated with check (true);
drop policy if exists servir_ler on public.servir;
create policy servir_ler on public.servir for select using (public.e_lideranca() or public.meu_papel() = 'lider');
drop policy if exists servir_editar on public.servir;
create policy servir_editar on public.servir for update using (public.e_lideranca() or public.meu_papel() = 'lider');
drop policy if exists insc_enviar on public.inscricoes;
create policy insc_enviar on public.inscricoes for insert to anon, authenticated with check (true);
drop policy if exists insc_ler on public.inscricoes;
create policy insc_ler on public.inscricoes for select using (public.e_lideranca() or public.meu_papel() = 'lider');

-- avisos e músicas: todos leem; a liderança publica
drop policy if exists avisos_ler on public.avisos;
create policy avisos_ler on public.avisos for select to anon, authenticated using (ativo or public.e_lideranca());
drop policy if exists avisos_escrever on public.avisos;
create policy avisos_escrever on public.avisos for all using (public.e_lideranca()) with check (public.e_lideranca());
drop policy if exists musicas_ler on public.musicas_semana;
create policy musicas_ler on public.musicas_semana for select to anon, authenticated using (true);
drop policy if exists musicas_escrever on public.musicas_semana;
create policy musicas_escrever on public.musicas_semana for all using (public.e_lideranca()) with check (public.e_lideranca());

-- =====================================================================
-- Fotos do rosto (Storage): pasta privada; cada um envia a sua,
-- só o próprio membro e o Conselho veem.
-- =====================================================================
insert into storage.buckets (id, name, public) values ('fotos','fotos', false) on conflict do nothing;
drop policy if exists fotos_enviar on storage.objects;
create policy fotos_enviar on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists fotos_trocar on storage.objects;
create policy fotos_trocar on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists fotos_ver on storage.objects;
create policy fotos_ver on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and ((storage.foldername(name))[1] = auth.uid()::text or public.e_lideranca()));

-- =====================================================================
-- Depois do primeiro login do pastor, rode (trocando o e-mail):
--   update public.perfis set papel = 'pastor' where email = 'email-do-pastor@exemplo.com';
-- Para presbíteros, diáconos e líderes, troque 'pastor' pelo papel certo.
-- =====================================================================

-- registrar um contato atualiza a ficha do membro
create or replace function public.ao_registrar_contato() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.membros set ultimo_contato = new.criado_em,
    proximo_contato = coalesce(new.proximo_em, proximo_contato)
  where id = new.membro_id;
  return new;
end $$;
drop trigger if exists ao_registrar_contato on public.contatos;
create trigger ao_registrar_contato after insert on public.contatos
  for each row execute function public.ao_registrar_contato();

-- funções de gatilho não podem ser chamadas direto pela API
revoke execute on function public.novo_usuario() from public, anon, authenticated;
revoke execute on function public.ao_registrar_contato() from public, anon, authenticated;
-- meu_papel() fica liberada: as regras de acesso precisam dela, e ela só devolve o papel de quem pergunta.

-- permissões das tabelas (projetos novos do Supabase não liberam nada sozinhos)
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;
grant insert on public.motivos_oracao, public.pedidos_visita, public.servir, public.inscricoes to anon;
grant select on public.avisos, public.musicas_semana to anon;
grant select, insert, update, delete on public.perfis, public.membros, public.filhos, public.contatos, public.motivos_oracao, public.pedidos_visita, public.servir, public.inscricoes, public.avisos, public.musicas_semana to authenticated;
grant select on public.pessoas_cuidado to authenticated;

-- ===== dez/2026: engrenagem do admin, métricas, programações com álbum, curtidas e comentários =====
-- (aplicado como a migração admin_metricas_album_pregacoes; ver o texto completo no histórico do projeto)
