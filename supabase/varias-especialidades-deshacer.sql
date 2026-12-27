-- Deshace varias-especialidades.sql: cada cuenta vuelve a usar solo su
-- especialidad principal. Los grupos multiespecialidad siguen funcionando.
-- Las adicionales ya asignadas se borran.
begin;
update public.perfiles set especialidades_extra = null, especialidad_activa = null
 where especialidades_extra is not null or especialidad_activa is not null;
create or replace function public.fn_perfil_proteger_permisos()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if current_user in ('authenticated', 'anon') and not public.fn_es_admin()
     and (new.rol, new.estado, new.especialidad, new.rol_clinico, new.admin_titular)
         is distinct from
         (old.rol, old.estado, old.especialidad, old.rol_clinico, old.admin_titular) then
    raise exception 'Solo un administrador puede cambiar el rol, el estado o la especialidad.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
create or replace function public.fn_puedo_escribir_paciente(p_medico uuid, p_equipo uuid, p_especialidades text[])
returns boolean language sql stable security definer set search_path to 'public' as $$
  select p_equipo is null
      or p_medico = auth.uid()
      or coalesce(cardinality(p_especialidades), 0) = 0
      or not exists (select 1 from public.equipos where id = p_equipo and multiespecialidad)
      or coalesce(public.fn_especialidad_de(auth.uid()) = any (p_especialidades), false);
$$;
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
    v_esp := public.fn_especialidad_de(coalesce(auth.uid(), new.medico_id));
    if v_esp is not null then new.especialidades := array[v_esp]; end if;
  end if;
  return new;
end;
$$;
drop function if exists public.fn_especialidades_de(uuid);
alter table public.perfiles drop column if exists especialidades_extra;
alter table public.perfiles drop column if exists especialidad_activa;
commit;
select 'Listo: una especialidad por cuenta' as resultado;
