-- Avisos só para a liderança (novos cadastros, pedidos de oração e de visita, quero servir, reflexões para revisar)
alter table public.push_inscricoes add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists push_inscricoes_user on public.push_inscricoes(user_id);
alter table public.notificacoes add column if not exists para text[];

drop policy if exists notificacoes_ler on public.notificacoes;
create policy notificacoes_ler on public.notificacoes for select
  using (para is null or public.tem_papel(variadic para));

create or replace function public.notificar_lideranca(p_chave text, p_tipo text, p_titulo text, p_corpo text, p_url text, p_para text[])
returns void language sql security definer set search_path to 'public' as $$
  insert into public.notificacoes (chave, tipo, titulo, corpo, url, para)
  values (p_chave, p_tipo, left(p_titulo,120), left(p_corpo,400), p_url, p_para)
  on conflict (chave) do nothing;
$$;
revoke all on function public.notificar_lideranca(text,text,text,text,text,text[]) from public, anon, authenticated;

create or replace function public.avisa_lideranca() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare cons text[] := array['pastor','presbitero','admin'];
begin
  if tg_table_name = 'membros' then
    if not public.e_conselho() then
      perform public.notificar_lideranca('lid:membro:'||new.id, 'lideranca', 'Novo cadastro no rol', 'Uma pessoa preencheu o cadastro de membro. Confira no Painel.', './#lider', cons);
    end if;
  elsif tg_table_name = 'perfis' then
    perform public.notificar_lideranca('lid:perfil:'||new.id, 'lideranca', 'Alguém entrou no app', 'Uma pessoa entrou e aguarda a liberação do acesso.', './#lider', cons);
  elsif tg_table_name = 'motivos_oracao' then
    perform public.notificar_lideranca('lid:oracao:'||new.id, 'lideranca', 'Novo motivo de oração', 'Chegou um motivo de oração. Veja no Painel.', './#lider', cons);
  elsif tg_table_name = 'pedidos_visita' then
    perform public.notificar_lideranca('lid:visita:'||new.id, 'lideranca', 'Pedido de visita', 'Alguém pediu uma visita pastoral. Veja no Painel.', './#lider', cons);
  elsif tg_table_name = 'servir' then
    perform public.notificar_lideranca('lid:servir:'||new.id, 'lideranca', 'Quero servir', 'Uma pessoa se ofereceu para servir. Veja no Painel.', './#lider', cons);
  elsif tg_table_name = 'reflexoes' then
    if new.status <> 'publicada' then
      perform public.notificar_lideranca('lid:refl:'||new.id, 'lideranca', 'Reflexão para revisar', 'Chegou uma reflexão para o pastor analisar.', './#lider', cons);
    end if;
  end if;
  return null;
exception when others then
  return null; -- o aviso nunca pode impedir o cadastro
end $$;

drop trigger if exists avisa_lideranca on public.membros;
create trigger avisa_lideranca after insert on public.membros for each row execute function public.avisa_lideranca();
drop trigger if exists avisa_lideranca on public.perfis;
create trigger avisa_lideranca after insert on public.perfis for each row execute function public.avisa_lideranca();
drop trigger if exists avisa_lideranca on public.motivos_oracao;
create trigger avisa_lideranca after insert on public.motivos_oracao for each row execute function public.avisa_lideranca();
drop trigger if exists avisa_lideranca on public.pedidos_visita;
create trigger avisa_lideranca after insert on public.pedidos_visita for each row execute function public.avisa_lideranca();
drop trigger if exists avisa_lideranca on public.servir;
create trigger avisa_lideranca after insert on public.servir for each row execute function public.avisa_lideranca();
drop trigger if exists avisa_lideranca on public.reflexoes;
create trigger avisa_lideranca after insert on public.reflexoes for each row execute function public.avisa_lideranca();
