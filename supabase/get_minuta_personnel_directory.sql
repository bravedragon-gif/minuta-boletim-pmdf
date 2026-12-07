-- RPC segura para consulta de diretório de efetivo no Gerador de Minuta.
-- Segue o mesmo padrão de segurança de get_red_scale_entries no projeto Seção Administrativa:
--   • Bloqueia acesso anônimo (anon / public)
--   • Exige sessão ativa e conta ativa via private.current_personnel_id()
--   • Expõe apenas os campos funcionais básicos necessários para redigir minutas
--   • Mantém intactas as políticas RLS da tabela public.personnel

begin;

create or replace function public.get_minuta_personnel_directory()
returns table (
  id uuid,
  nome text,
  matr text,
  matr_norm text,
  grad text,
  posto_grad text,
  quadro text,
  pttc boolean,
  unid text,
  secao text,
  ativo boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not exists (
    select 1
    from public.personnel caller
    where caller.id = private.current_personnel_id()
      and caller.ativo is distinct from false
  ) then
    return;
  end if;

  return query
  select
    p.id,
    coalesce(p.nome::text, ''),
    coalesce(p.matr::text, ''),
    coalesce(p.matr_norm::text, ''),
    coalesce(p.grad::text, ''),
    coalesce(p.posto_grad::text, ''),
    coalesce(p.quadro::text, ''),
    coalesce(p.pttc, false),
    coalesce(p.unid::text, ''),
    coalesce(p.secao::text, ''),
    coalesce(p.ativo, true)
  from public.personnel p
  order by coalesce(p.ativo, true) desc, coalesce(p.nome::text, '') asc;
end;
$$;

revoke all on function public.get_minuta_personnel_directory() from public, anon;
grant execute on function public.get_minuta_personnel_directory() to authenticated;

notify pgrst, 'reload schema';

commit;
