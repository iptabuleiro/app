-- 1) família: o próprio responsável ou o cônjuge (ligação em qualquer dos dois cadastros)
create or replace function public.filho_da_minha_familia(p_resp uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (
    select 1 from membros eu
    where eu.user_id = auth.uid()
      and (eu.id = p_resp
           or eu.conjuge_id = p_resp
           or exists (select 1 from membros c where c.id = p_resp and c.conjuge_id = eu.id)))
$$;
grant execute on function public.filho_da_minha_familia(uuid) to authenticated;

drop policy if exists filhos_tudo on public.filhos;
create policy filhos_tudo on public.filhos for all
  using (public.pode('rol') or public.filho_da_minha_familia(responsavel_id))
  with check (public.pode('rol') or public.filho_da_minha_familia(responsavel_id));

-- 2) nome comparável (sem acento, minúsculo, espaços únicos)
create or replace function public.nome_chave(t text) returns text language sql immutable as $$
  select regexp_replace(lower(translate(coalesce(t,''),'áàâãäéêèëíìîïóòôõöúùûüçÁÀÂÃÄÉÊÈËÍÌÎÏÓÒÔÕÖÚÙÛÜÇ','aaaaaeeeeiiiiooooouuuucAAAAAEEEEIIIIOOOOOUUUUC')),'\s+',' ','g')
$$;

-- 3) não deixa cadastrar o mesmo filho duas vezes na mesma família (pai e mãe cadastrando)
create or replace function public.filhos_sem_duplicar() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare fam uuid[]; ex filhos%rowtype;
begin
  select array_remove(array[m.id, m.conjuge_id] || coalesce((select array_agg(c.id) from membros c where c.conjuge_id = m.id), '{}'), null)
    into fam from membros m where m.id = new.responsavel_id;
  select * into ex from filhos f
   where f.responsavel_id = any(coalesce(fam, array[new.responsavel_id]))
     and f.id is distinct from new.id
     and public.nome_chave(f.nome) = public.nome_chave(new.nome)
     and (f.nascimento is null or new.nascimento is null or f.nascimento = new.nascimento)
   limit 1;
  if found then
    -- completa o que faltava no cadastro que já existia e não cria outro
    update filhos set nascimento = coalesce(ex.nascimento, new.nascimento), sexo = coalesce(ex.sexo, new.sexo),
      batizado = case when ex.batizado is null or ex.batizado = 'nao_sei' then coalesce(new.batizado, ex.batizado) else ex.batizado end
     where id = ex.id;
    return null;
  end if;
  return new;
end $$;
drop trigger if exists filhos_sem_duplicar on public.filhos;
create trigger filhos_sem_duplicar before insert on public.filhos for each row execute function public.filhos_sem_duplicar();

-- 4) junta os que já estão duplicados: fica o mais antigo, com o nome acentuado e os dados que faltavam
with fam as (
  select f.id, f.nome, f.nascimento, f.sexo, f.batizado, f.batismo_data, f.sociedades, f.criado_em,
         public.nome_chave(f.nome) k,
         least(f.responsavel_id, coalesce(m.conjuge_id, f.responsavel_id)) casal
  from filhos f join membros m on m.id = f.responsavel_id),
grp as (
  select k, casal, (array_agg(id order by criado_em))[1] fica, array_agg(id order by criado_em) todos
  from fam group by k, casal having count(*) > 1),
junta as (
  select g.fica, g.todos,
    (select nome from fam where id = any(g.todos) order by length(regexp_replace(nome,'[^À-ÿ]','','g')) desc, criado_em limit 1) nome,
    (select max(nascimento) from fam where id = any(g.todos)) nascimento,
    (select max(sexo) from fam where id = any(g.todos)) sexo,
    (select batismo_data from fam where id = any(g.todos) and batismo_data is not null limit 1) batismo_data,
    (select array(select distinct unnest(sociedades) from fam where id = any(g.todos) and sociedades is not null)) sociedades
  from grp g),
up as (
  update filhos f set nome = j.nome, nascimento = coalesce(f.nascimento, j.nascimento), sexo = coalesce(f.sexo, j.sexo),
    batismo_data = coalesce(f.batismo_data, j.batismo_data),
    sociedades = case when coalesce(array_length(j.sociedades,1),0) > 0 then j.sociedades else f.sociedades end
  from junta j where f.id = j.fica returning f.id)
delete from filhos where id in (select unnest(todos[2:]) from junta);
