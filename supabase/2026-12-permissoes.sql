-- Administração de permissões: o pastor e o admin decidem o que cada função vê e faz.
-- Config em conteudo.chave='permissoes' = {funcoes:[{k,n}], acessos:{funcao:[permissões]}}
insert into public.conteudo (chave, valor) values ('permissoes', jsonb_build_object(
  'funcoes', jsonb_build_array(
    jsonb_build_object('k','presbitero','n','Presbítero'), jsonb_build_object('k','diacono','n','Diácono'),
    jsonb_build_object('k','tesoureiro','n','Tesoureiro'), jsonb_build_object('k','comunicacao','n','Comunicação'),
    jsonb_build_object('k','dep_infantil','n','Departamento infantil'), jsonb_build_object('k','obra','n','Comissão da reforma'),
    jsonb_build_object('k','lider_pg','n','Líder de PG'), jsonb_build_object('k','recepcao','n','Recepção'),
    jsonb_build_object('k','coral','n','Regente do coral'), jsonb_build_object('k','ump','n','Diretoria UMP'),
    jsonb_build_object('k','saf','n','Diretoria SAF'), jsonb_build_object('k','lider','n','Líder de ministério')),
  'acessos', jsonb_build_object(
    'presbitero', jsonb_build_array('cuidado','pessoas','rol','servir','reflexoes','avisos','conselho','financeiro','diaconia','oficinas','atividades','enviar_aviso'),
    'diacono', jsonb_build_array('diaconia','servir','avisos'),
    'tesoureiro', jsonb_build_array('financeiro'),
    'comunicacao', jsonb_build_array('pregacoes','series','agenda','programacoes','enviar_aviso','versiculos','musicas'),
    'dep_infantil', jsonb_build_array('atividades'),
    'obra', jsonb_build_array('obra'),
    'lider', jsonb_build_array('servir'))))
on conflict (chave) do nothing;

create or replace function public.pode(chave text) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select coalesce(
    public.tem_papel('admin','pastor')
    or exists (select 1 from public.perfis p, public.conteudo c, jsonb_each(c.valor->'acessos') a
               where p.id = auth.uid() and c.chave = 'permissoes'
                 and (a.key = p.papel::text or a.key = any(p.funcoes)) and a.value ? chave), false)
$$;
grant execute on function public.pode(text) to authenticated, anon;

-- funções que já existiam passam a seguir a configuração
create or replace function public.e_financas() returns boolean language sql stable set search_path to 'public' as $$ select public.pode('financeiro') $$;
create or replace function public.e_obra() returns boolean language sql stable set search_path to 'public' as $$ select public.pode('obra') $$;
create or replace function public.pode_lancar() returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.pode('pregacoes') or coalesce((select papel <> 'pendente' and coalesce(ministerio,'') ~* '(comunica|m[uú]sica|louvor)' from public.perfis where id = auth.uid()), false) $$;

-- cuidado pastoral: oração e visitas
drop policy if exists oracao_ler on public.motivos_oracao; create policy oracao_ler on public.motivos_oracao for select using (public.pode('cuidado'));
drop policy if exists oracao_marcar on public.motivos_oracao; create policy oracao_marcar on public.motivos_oracao for update using (public.pode('cuidado'));
drop policy if exists of_ver on public.oracoes_feitas; create policy of_ver on public.oracoes_feitas for select using (public.pode('cuidado'));
drop policy if exists of_marcar on public.oracoes_feitas; create policy of_marcar on public.oracoes_feitas for insert with check (public.pode('cuidado') and user_id = auth.uid());
drop policy if exists visita_ler on public.pedidos_visita; create policy visita_ler on public.pedidos_visita for select using (public.pode('cuidado'));
drop policy if exists visita_editar on public.pedidos_visita; create policy visita_editar on public.pedidos_visita for update using (public.pode('cuidado'));
-- acompanhamento pastoral (contatos e anotações)
drop policy if exists contatos_tudo on public.contatos; create policy contatos_tudo on public.contatos for all using (public.pode('pessoas')) with check (public.pode('pessoas'));
-- rol de membros
drop policy if exists membros_ver on public.membros; create policy membros_ver on public.membros for select using (user_id = auth.uid() or public.pode('rol') or public.pode('pessoas'));
drop policy if exists membros_editar on public.membros; create policy membros_editar on public.membros for update using (user_id = auth.uid() or public.pode('rol'));
drop policy if exists membros_criar on public.membros; create policy membros_criar on public.membros for insert with check (user_id = auth.uid() or public.pode('rol'));
drop policy if exists membros_apagar on public.membros; create policy membros_apagar on public.membros for delete using (public.pode('rol'));
drop policy if exists filhos_tudo on public.filhos; create policy filhos_tudo on public.filhos for all
  using (public.pode('rol') or exists (select 1 from public.membros m where m.id = filhos.responsavel_id and m.user_id = auth.uid()))
  with check (public.pode('rol') or exists (select 1 from public.membros m where m.id = filhos.responsavel_id and m.user_id = auth.uid()));
drop policy if exists fotos_ver on storage.objects; create policy fotos_ver on storage.objects for select
  using (bucket_id = 'fotos' and ((storage.foldername(name))[1] = auth.uid()::text or public.pode('rol') or public.pode('pessoas')));
-- acessos e funções: só o pastor e o admin
drop policy if exists perfis_editar on public.perfis; create policy perfis_editar on public.perfis for update using (public.tem_papel('admin','pastor'));
drop policy if exists perfis_ver on public.perfis; create policy perfis_ver on public.perfis for select using (id = auth.uid() or public.e_lideranca() or public.pode('rol') or public.pode('pessoas'));
-- servir e inscrições
drop policy if exists servir_ler on public.servir; create policy servir_ler on public.servir for select using (public.pode('servir'));
drop policy if exists servir_editar on public.servir; create policy servir_editar on public.servir for update using (public.pode('servir'));
drop policy if exists insc_ler on public.inscricoes; create policy insc_ler on public.inscricoes for select using (public.pode('servir') or public.pode('oficinas'));
-- avisos do mural
drop policy if exists avisos_escrever on public.avisos; create policy avisos_escrever on public.avisos for all using (public.pode('avisos')) with check (public.pode('avisos'));
drop policy if exists avisos_ler on public.avisos; create policy avisos_ler on public.avisos for select using (ativo or public.pode('avisos'));
-- conselho
drop policy if exists reunioes_conselho on public.reunioes; create policy reunioes_conselho on public.reunioes for all using (public.pode('conselho')) with check (public.pode('conselho'));
drop policy if exists ata_itens_conselho on public.ata_itens; create policy ata_itens_conselho on public.ata_itens for all using (public.pode('conselho')) with check (public.pode('conselho'));
drop policy if exists documentos_conselho on public.documentos; create policy documentos_conselho on public.documentos for all using (public.pode('conselho')) with check (public.pode('conselho'));
drop policy if exists relpresb_conselho on public.relatorios_presbiterio; create policy relpresb_conselho on public.relatorios_presbiterio for all using (public.pode('conselho')) with check (public.pode('conselho'));
-- métricas
drop policy if exists ac_admin on public.acessos; create policy ac_admin on public.acessos for select using (public.pode('metricas'));
-- reflexões (revisão)
drop policy if exists reflexoes_conselho_editar on public.reflexoes; create policy reflexoes_conselho_editar on public.reflexoes for update using (public.pode('reflexoes')) with check (public.pode('reflexoes'));
drop policy if exists reflexoes_ler on public.reflexoes; create policy reflexoes_ler on public.reflexoes for select using (status = 'publicada' or autor = auth.uid() or public.pode('reflexoes'));
drop policy if exists reflexoes_apagar on public.reflexoes; create policy reflexoes_apagar on public.reflexoes for delete using (public.pode('reflexoes') or (autor = auth.uid() and status <> 'publicada'));
-- notificação de aviso e programações dos outros
drop policy if exists notificacoes_aviso on public.notificacoes; create policy notificacoes_aviso on public.notificacoes for insert to authenticated with check (public.pode('enviar_aviso') and tipo = 'aviso');
drop policy if exists prog_editar on public.programacoes; create policy prog_editar on public.programacoes for update to authenticated using (criado_por = auth.uid() or public.pode('programacoes'));
drop policy if exists prog_apagar on public.programacoes; create policy prog_apagar on public.programacoes for delete to authenticated using (criado_por = auth.uid() or public.pode('programacoes'));
drop policy if exists alb_apagar on public.album_midias; create policy alb_apagar on public.album_midias for delete using (autor = auth.uid() or public.pode('programacoes'));
-- conteúdo do app por chave
drop policy if exists conteudo_comunicacao on public.conteudo; drop policy if exists conteudo_conselho_servir on public.conteudo;
drop policy if exists conteudo_infantil on public.conteudo; drop policy if exists conteudo_obra on public.conteudo;
create or replace function public.pode_conteudo(k text) returns boolean language sql stable set search_path to 'public' as $$
  select case
    when k = 'permissoes' then public.tem_papel('admin','pastor')
    when k in ('versiculos','pregacoes','series','agenda','atividades','obra','oficinas') then public.pode(k)
    when k = 'degraca' then public.pode('oficinas')
    when k in ('musicas','podcast') then public.pode('musicas')
    else public.e_admin() end $$;
drop policy if exists conteudo_funcoes on public.conteudo;
create policy conteudo_funcoes on public.conteudo for all to authenticated using (public.pode_conteudo(chave)) with check (public.pode_conteudo(chave));
-- imagens do site por pasta
drop policy if exists site_obra_enviar on storage.objects; drop policy if exists site_obra_trocar on storage.objects;
drop policy if exists site_atividades_enviar on storage.objects; drop policy if exists site_atividades_trocar on storage.objects;
drop policy if exists site_series_enviar on storage.objects; drop policy if exists site_series_trocar on storage.objects;
create policy site_funcoes_enviar on storage.objects for insert to authenticated with check (bucket_id = 'site' and (
  ((storage.foldername(name))[1] = 'obra' and public.pode('obra')) or ((storage.foldername(name))[1] = 'atividades' and public.pode('atividades')) or ((storage.foldername(name))[1] = 'series' and public.pode('series'))));
create policy site_funcoes_trocar on storage.objects for update to authenticated using (bucket_id = 'site' and (
  ((storage.foldername(name))[1] = 'obra' and public.pode('obra')) or ((storage.foldername(name))[1] = 'atividades' and public.pode('atividades')) or ((storage.foldername(name))[1] = 'series' and public.pode('series'))));

-- Diaconia: necessidades, demandas e campanhas (diáconos registram; pastor e presbíteros veem)
create table if not exists public.diaconia (
  id uuid primary key default gen_random_uuid(),
  tipo text not null default 'necessidade', -- necessidade | demanda | campanha
  titulo text not null, descricao text, pessoa text, contato text,
  status text not null default 'aberta', -- aberta | andamento | resolvida
  criado_por uuid default auth.uid(), criado_em timestamptz not null default now(), resolvido_em timestamptz);
alter table public.diaconia enable row level security;
grant select, insert, update, delete on public.diaconia to authenticated;
grant all on public.diaconia to service_role;
drop policy if exists diaconia_tudo on public.diaconia;
create policy diaconia_tudo on public.diaconia for all to authenticated using (public.pode('diaconia')) with check (public.pode('diaconia'));

-- (no banco, as políticas existentes foram trocadas com ALTER POLICY, que tem o mesmo efeito)
-- correção: o parâmetro de pode() é usado como $1, para não confundir com a coluna conteudo.chave

-- novas colunas
alter table public.membros add column if not exists trabalho text;
alter table public.membros add column if not exists servir_areas text[] not null default '{}';
alter table public.membros add column if not exists servir_outro text;
alter table public.membros add column if not exists fora_do_rol text;          -- 'ministro' = pastor/ministro, não entra no rol
alter table public.contatos add column if not exists quando timestamptz;
alter table public.contatos add column if not exists onde text;
alter table public.pedidos_visita add column if not exists marcada_em timestamptz;
alter table public.musicas_semana add column if not exists fixacao_link text;
alter table public.musicas_semana add column if not exists preparacao_link text;

-- o membro não mexe no próprio registro do rol (situação, saída, fora do rol)
create or replace function public.protege_membro() returns trigger language plpgsql set search_path to 'public' as $$
begin
  if not public.pode('rol') then
    new.conferido := false;
    if tg_op = 'UPDATE' then
      new.lider_de := old.lider_de; new.situacao := old.situacao; new.fora_do_rol := old.fora_do_rol;
      new.demissao_tipo := old.demissao_tipo; new.demissao_data := old.demissao_data;
    else new.fora_do_rol := null; new.demissao_tipo := null; new.demissao_data := null;
    end if;
  end if;
  new.atualizado_em := now();
  return new;
end $$;

-- versículo do dia por notificação, toda manhã às 6h30 (Maceió)
create or replace function public.notif_versiculo() returns void language plpgsql security definer set search_path to 'public' as $$
declare hoje date := (now() at time zone 'America/Maceio')::date; d jsonb; t text; r text;
begin
  select valor->'dias'->(extract(dow from hoje)::int) into d from public.conteudo where chave = 'versiculos';
  t := nullif(trim(coalesce(d->>'texto','')),''); r := nullif(trim(coalesce(d->>'ref','')),'');
  if t is null then return; end if;
  perform public.notificar('vd:'||hoje::text, 'versiculo', 'Versículo do dia',
    '“'||regexp_replace(t,'^[“"]|[”"]$','','g')||'”'||coalesce(' '||r,''), './#inicio');
end $$;
select cron.schedule('ipt-versiculo', '30 9 * * *', 'select public.notif_versiculo()');

-- 12/12: correção — em pode(), "chave" era lido como a coluna conteudo.chave, então ninguém fora admin/pastor tinha permissão.
create or replace function public.pode(chave text) returns boolean language sql stable security definer set search_path to 'public' as $function$
  select coalesce(
    public.tem_papel('admin','pastor')
    or exists (select 1 from public.perfis p, public.conteudo c, jsonb_each(c.valor->'acessos') a
               where p.id = auth.uid() and c.chave = 'permissoes'
                 and (a.key = p.papel::text or a.key = any(p.funcoes)) and a.value ? $1), false)
$function$;
-- o envio com substituição (upsert) precisa poder ler o arquivo; o bucket "site" já é público
create policy site_ver on storage.objects for select to public using (bucket_id = 'site');

-- métricas: o administrador geral e os aparelhos dele não contam
create table if not exists public.metricas_ignorar(aparelho text primary key, criado_em timestamptz default now());
alter table public.metricas_ignorar enable row level security;
create policy metricas_ignorar_ver on public.metricas_ignorar for select using (public.pode('metricas'));
create or replace function public.acessos_filtra() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.user_id is not null and exists (select 1 from perfis where id = new.user_id and papel = 'admin') then
    if new.aparelho is not null then insert into metricas_ignorar(aparelho) values (new.aparelho) on conflict do nothing; end if;
    return null;
  end if;
  if new.aparelho is not null and exists (select 1 from metricas_ignorar where aparelho = new.aparelho) then return null; end if;
  return new;
end $$;
create trigger acessos_filtra before insert on public.acessos for each row execute function public.acessos_filtra();

-- 13/12 — auditoria de segurança
create or replace view public.pessoas_cuidado as
  select id, nome, situacao, whatsapp, lider_de, ultimo_contato, proximo_contato, foto_path, pg, trilha, visita_ano, conferido, criado_em
  from public.membros where public.pode('pessoas') or public.pode('cuidado');
alter policy perfis_ver on public.perfis using ((id = auth.uid()) or public.tem_papel('admin','pastor') or public.pode('rol') or public.pode('pessoas'));
revoke execute on function public.notif_versiculo(), public.notificacoes_enviar(), public.avisa_lideranca(), public.acessos_filtra(),
  public.liga_conjuge(), public.notif_conteudo(), public.notif_pregacao(), public.notif_programacao(), public.notif_reflexao() from public, anon, authenticated;
-- limites de tamanho nos formulários públicos (NOT VALID): motivos_oracao, pedidos_visita, servir
-- cônjuge ligado: membros.conjuge_id, conjuge_sugestoes(q), gatilho liga_conjuge; protege_membro ignora a ligação automática
-- escalas de domingo: tabela escalas, pode_escala(m), escala_pessoas(); dons: membros_servir()

-- 14/12 — sociedades internas e ministérios (participação, sem acesso no app)
alter table public.membros add column if not exists sociedades text[] not null default '{}';
alter table public.filhos add column if not exists sociedades text[] not null default '{}';
-- funções de diretoria: ump, upa, saf, uph, ucp (nomes "Diretoria da …"); sociedade_membros(s), sociedades_contagem(); escala_pessoas inclui quem participa da Recepção/Coral/Louvor

-- 2026-12-14: página de oração (oracao_itens, oracao_orando, permissão "oracao"), coluna restrito,
-- conversas_pastorais (permissão "conversa": só pastor/admin por padrão) e aviso à liderança 'lid:conversa:*'.
-- Função de borda "apmt" (supabase/functions/apmt) lê o site da APMT para foto, região e link dos missionários.

-- 2026-12-14 (correção): oracao_itens, oracao_orando e biblioteca_itens estavam sem GRANT para anon/authenticated.
-- A regra bib_arq_ver lia biblioteca_itens direto e, sem permissão, derrubava a leitura de TODOS os buckets
-- (álbum e fotos do rol). Agora usa a função security definer bib_arquivo_visivel(name).

-- 2026-12-14: editor das páginas. e_editor_paginas() (admin, pastor, presbítero, diácono, lider ou qualquer função);
-- pode_conteudo libera pg:(ajuntamento|quem|servir|oracao|mural) e t:/i:/h: dessas páginas; bucket site/paginas/ para fotos;
-- lideranca_publica inclui as funções ump, saf, uph, recepcao, comunicacao, coral, dep_infantil, lider_pg.

-- 2026-12-14: cargos das diretorias como 'ump:presidente', 'saf:tesoureiro' etc. (Manual Unificado, art. 17).
-- pode() e tem_papel() contam o cargo como a sociedade ('ump'); novas funções musica e acampamento;
-- lideranca_publica devolve os cargos e as lideranças dos ministérios.

-- v87: culto em família editável pela engrenagem (conteudo 'culto_familia' com pode('musicas'); musicas_semana também aceita pode('musicas'))
-- pode_conteudo: when k in ('musicas','podcast','culto_familia') then public.pode('musicas')
-- policy musicas_escrever: using/with check (public.e_lideranca() or public.pode('musicas'))

-- v91: lembrete do cadastro de membro e revisão da semana
-- eu_tenho_cadastro(): true se existe linha em membros com user_id = auth.uid() ou o mesmo e-mail (só authenticated)
-- membros_sem_cadastro(): nomes de quem está marcado como membro e não tem cadastro (só pode('rol') ou admin)
-- notif_revisao(): aviso 'Revisão da semana no app' para quem tem a função 'revisao'; cron 'ipt-revisao' às quartas 10:00 UTC (7h em Maceió)
-- cron 'ipt-versiculo' mudou de 30 9 (6h30) para 0 8 (5h em Maceió)

-- v93: página da SAF (conteudo 'saf_oracao' {link, recado}; pode_conteudo: admin, pastor, saf ou enviar_aviso)
-- saf_avisar(titulo, corpo): notificação para todos com url ./#saf; só admin/pastor/saf/enviar_aviso; uma a cada 20 min

-- v96: PGs desta semana (conteudo 'pg_semana' {data, recado, itens[{id,nome,status hoje|recesso,hora,estudo,endereco,maps}]})
-- pode_conteudo 'pg_semana': admin, pastor, presbitero, pg ou enviar_aviso
-- pg_avisar(titulo, corpo, url): notificação para todos (url ./#pg ou Google Maps); uma a cada 20 min

-- v98: membros sem cadastro no Rol
-- membros_sem_cadastro() agora devolve id, nome, email, whatsapp (achado em servir/conversas/inscrições/visitas/oração pelo e-mail) e tem_push
-- lembrar_cadastro(ids): notificação só para essas pessoas (para = 'u:<id>'), url ./#cadastro; uma a cada 10 min
-- policy notificacoes_ler: também vê quem está em para como 'u:<id>'
-- edge function push v4: aceita 'u:<id>' em para

-- v99: Painel › Comunicação › Notificações
-- notif_painel(): aparelhos, pessoas, sem conta, contas, quem recebe, quem não ativou (com WhatsApp do rol) e as últimas 40 notificações; só avisos/enviar_aviso/admin
-- v99 (cont.): notif_painel() devolve também id, url e tipo de cada notificação (para Reenviar e Editar)
-- v100: notif_painel() separa: gente (conta, membro, ficha no rol, notificações), ultimos (automáticas por tipo), avisos (enviados por alguém) e acessos (avisos da liderança, lid:*)

-- v101: culto em família com versículo em cada passo, tema, várias perguntas, lições práticas ("Para viver") e versículo na oração final
-- campos novos em conteudo 'culto_familia'.dias[n]: confVerso, confRef, louvVerso, louvRef, tema, adultos, criancas, licoes, oraVerso, oraRef, faseTxt

-- v103: mural rotativo editável (conteudo 'carrossel' {ocultos:[s-servir|s-pg|s-prog|s-saf|s-ajunt], extras:[{id,rotulo,titulo,texto,cor,img,acao,url,inicio,fim,ativo}]})
-- pode_conteudo 'carrossel': avisos, enviar_aviso ou admin; storage site/carrossel/ (insert/update) para os mesmos

-- v105: album.js usa ids prgSalvar/prgApagar (antes pgSalvar, que colidia com o botão Salvar do editor de páginas)
-- v106: programações futuras (programacoes.data >= ontem) entram sozinhas no mural rotativo; esconder com ocultos 'prog:<id>'
-- v106: ordem única do mural rotativo em conteudo.carrossel.ordem (x:<id> | prog:<id> | s-servir...), setas no editor
-- v111: rpc culto_familia_painel(p_dias) security definer, só para pode('metricas'); aba Métricas › Culto em família
-- v112: programacoes.publico (default true); prog_ver = publico or e_membro() or autor; notif_programacao manda para membros quando publico=false; trigger notif_programacao_publico ajusta notificações já enviadas; nascimento da Olívia (f8ed17d9) = só membros
-- v113: tabela culto_relatos (insert anon/auth; ler/apagar pode('metricas') ou admin); trigger notif_culto_relato avisa admin e pastor (lid:culto:<id>); .cd-nav[hidden] some na tela final
-- v115: agenda dos próximos 7 dias com datas e programações; conteudo 'agenda_excecoes' {data:{'horário · nome':'motivo'}}; pode_conteudo agenda_excecoes = agenda, enviar_aviso, admin/pastor/presbitero/saf/pg; SAF 22/12 e PG 23/12 marcados como não haverá
-- v116: acessos_filtra ignora só as contas do Bruno (a8679a8e..., 3958ce10...) e os aparelhos delas; metricas_ignorar zerada
-- v117: acessos_filtra ignora só a conta da IPT (a8679a8e...); sem login sempre conta (metricas_ignorar zerada e sem uso); admins contam
-- v118: filhos da família (cônjuge vê e corrige), trigger filhos_sem_duplicar, 3 duplicados juntados (ver 2026-12-filhos-familia.sql)
-- v121: tabela missoes_adocoes (famílias que adotam missionários; nomes só para membros); membros podem acrescentar missão (oi_novo); 9 missionários e adoções cadastrados
-- v122: missoes_adocoes.avisar uuid[]; rpc participar_missao/sair_missao/avisar_missao; notif_missoes() + cron ipt-missoes 0 15 * * * (a cada 2 dias desde 26/12, 12h Maceió, para u:<id>); link #missao/<id>
-- v123: participar_missao recusa projeto que já tem outra família; notif_missoes_convite() + cron ipt-missoes-convite 0 13 * * 3 (quarta 10h) para quem não participa; campo sensível automático (sem país ou nome em iniciais); quadro Missões no mural rotativo (assets/missoes-slide.jpg, ação missoes)
-- v125: acessos_filtra ignora as duas contas do Bruno; métricas anexam o usuário aos registros feitos antes do login carregar; apagados os registros sem login do aparelho do Bruno (521fad91...)
-- v126: conteudo 'versiculos_datas' {data:{texto,ref}} vale mais que o do dia da semana (app e notif_versiculo); Natal 25-27/12
-- v127: Métricas › Culto em família por data (mais recente primeiro); notificação de relato abre #painel/mculto (bolinha na área e na aba); relatos novos marcados; ref do relato com dia e passagem

-- v129: fundo do versículo editável (conteudo 'verso_fundo'), mesma permissão dos versículos
-- create or replace function pode_conteudo: incluir 'verso_fundo' em ('versiculos',...) via pode('versiculos')

-- v131: Semana de Oração 2027 (conteudo 'semana_oracao' {link}: pode('enviar_aviso') ou admin/pastor/presbitero)
-- notif_semana_oracao(): de 3 a 9/1/2027, às 5h50 de Maceió (cron 'ipt-semana-oracao' '50 8 * * *'), abre ./#semana-oracao
