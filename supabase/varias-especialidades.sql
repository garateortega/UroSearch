-- ════════════════════════════════════════════════════════════════════
-- varias-especialidades.sql — Una cuenta con más de una especialidad
--
--   · perfiles.especialidad sigue siendo la principal;
--   · especialidades_extra: las adicionales, que solo autoriza un admin;
--   · especialidad_activa: con cuál está trabajando. La elige cada persona,
--     pero solo entre las suyas.
-- Una especialidad adicional NO abre pacientes de otros equipos. En un grupo
-- multiespecialidad permite modificar a los que están a cargo de ella.
-- Nadie cambia de especialidad al correr esto: todo parte vacío.
--
-- Requiere haber corrido antes grupos-multiespecialidad.sql.
-- Se puede correr más de una vez. Si algo falla, no queda nada a medias.
-- Para volver atrás: supabase/varias-especialidades-deshacer.sql
-- ════════════════════════════════════════════════════════════════════

begin;

do $$
begin
  if to_regprocedure('public.fn_puedo_escribir_paciente(uuid,uuid,text[])') is null
     or to_regprocedure('public.fn_perfil_proteger_permisos()') is null then
    raise exception 'Primero corre seguridad-equipos.sql y grupos-multiespecialidad.sql. No se cambió nada.';
  end if;
end $$;

alter table public.perfiles add column if not exists especialidades_extra text[];
alter table public.perfiles add column if not exists especialidad_activa text;

-- ── 1. Las adicionales las da un admin; la activa debe ser una de las propias ──
create or replace function public.fn_perfil_proteger_permisos()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if current_user in ('authenticated', 'anon') and not public.fn_es_admin()
     and (new.rol, new.estado, new.especialidad, new.rol_clinico, new.admin_titular, new.especialidades_extra)
         is distinct from
         (old.rol, old.estado, old.especialidad, old.rol_clinico, old.admin_titular, old.especialidades_extra) then
    raise exception 'Solo un administrador puede cambiar el rol, el estado o la especialidad.'
      using errcode = '42501';
  end if;
  -- También la limpia cuando el admin quita la especialidad que estaba en uso.
  if new.especialidad_activa is not null
     and not coalesce(new.especialidad_activa = any (array_append(new.especialidades_extra, new.especialidad)), false) then
    new.especialidad_activa := null;
  end if;
  return new;
end;
$$;

-- ── 2. Todas mis especialidades cuentan para modificar en los grupos ──
create or replace function public.fn_especialidades_de(p_user uuid)
returns text[] language sql stable security definer set search_path to 'public' as $$
  select coalesce(array_agg(distinct c), '{}') from (
    select public.fn_clave_especialidad(x) as c
    from public.perfiles p, unnest(array_append(p.especialidades_extra, p.especialidad)) x
    where p.id = p_user) t
  where c is not null;
$$;
revoke execute on function public.fn_especialidades_de(uuid) from public, anon, authenticated;

create or replace function public.fn_puedo_escribir_paciente(p_medico uuid, p_equipo uuid, p_especialidades text[])
returns boolean language sql stable security definer set search_path to 'public' as $$
  select p_equipo is null
      or p_medico = auth.uid()
      or coalesce(cardinality(p_especialidades), 0) = 0
      or not exists (select 1 from public.equipos where id = p_equipo and multiespecialidad)
      or p_especialidades && public.fn_especialidades_de(auth.uid());
$$;

-- ── 3. Un paciente nuevo queda a cargo de la especialidad activa ──
create or replace function public.fn_paciente_especialidad()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare v_esp text;
begin
  -- La especialidad a cargo pertenece al equipo: al cambiar de equipo se rehace.
  if tg_op = 'UPDATE' then
    if new.equipo_id is not distinct from old.equipo_id then return new; end if;
    new.especialidades := null;
  end if;
  if new.equipo_id is null then new.especialidades := null; return new; end if;
  if coalesce(cardinality(new.especialidades), 0) = 0
     and exists (select 1 from public.equipos where id = new.equipo_id and multiespecialidad) then
    select public.fn_clave_especialidad(coalesce(especialidad_activa, especialidad)) into v_esp
      from public.perfiles where id = coalesce(auth.uid(), new.medico_id);
    if v_esp is not null then new.especialidades := array[v_esp]; end if;
  end if;
  return new;
end;
$$;

commit;

select 'Listo: varias especialidades por cuenta disponibles' as resultado;
