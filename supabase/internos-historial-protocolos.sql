-- ════════════════════════════════════════════════════════════════════
-- internos-historial-protocolos.sql
--
--   1. Un interno elige en qué especialidad está rotando, y en los grupos
--      multiespecialidad puede escribir en los pacientes de esa especialidad.
--   2. Historial: quién hizo qué en cada paciente (ficha, evoluciones,
--      exámenes, imágenes y pendientes). Lo escribe la base sola: nadie puede
--      agregar, cambiar ni borrar líneas desde la app.
--   3. Cada protocolo de la Biblioteca queda en una especialidad.
--
-- No borra ni modifica datos. El historial empieza al correr esto: lo anterior
-- no aparece. Al eliminar un paciente se elimina también su historial.
-- Requiere haber corrido antes varias-especialidades.sql y grupos-secciones.sql.
-- Se puede correr más de una vez. Si algo falla, no queda nada a medias.
-- Para volver atrás: supabase/internos-historial-protocolos-deshacer.sql
-- ════════════════════════════════════════════════════════════════════

begin;

do $$
begin
  if to_regprocedure('public.fn_especialidades_de(uuid)') is null
     or to_regprocedure('public.fn_soy_anestesia()') is null
     or to_regprocedure('public.puedo_ver_paciente(uuid,uuid)') is null then
    raise exception 'Primero corre varias-especialidades.sql y grupos-secciones.sql. No se cambió nada.';
  end if;
end $$;

-- ── 1. Rotación del interno ──
-- Igual que en varias-especialidades.sql, salvo que un interno puede dejar
-- cualquier especialidad como activa: es la de su rotación.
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
  if new.especialidad_activa is not null and new.rol is distinct from 'interno'
     and not coalesce(new.especialidad_activa = any (array_append(new.especialidades_extra, new.especialidad)), false) then
    new.especialidad_activa := null;
  end if;
  return new;
end;
$$;

create or replace function public.fn_especialidades_de(p_user uuid)
returns text[] language sql stable security definer set search_path to 'public' as $$
  select coalesce(array_agg(distinct c), '{}') from (
    select public.fn_clave_especialidad(x) as c
    from public.perfiles p,
         unnest(array_append(p.especialidades_extra, p.especialidad)
                || case when p.rol = 'interno' then array[p.especialidad_activa] else '{}'::text[] end) x
    where p.id = p_user) t
  where c is not null;
$$;
revoke execute on function public.fn_especialidades_de(uuid) from public, anon, authenticated;

-- Un interno no elimina pacientes: se perdería también su historial.
create or replace function public.fn_soy_interno()
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and rol = 'interno');
$$;
revoke execute on function public.fn_soy_interno() from public, anon;
grant  execute on function public.fn_soy_interno() to authenticated;
drop policy if exists interno_no_elimina_pacientes on public.pacientes;
create policy interno_no_elimina_pacientes on public.pacientes as restrictive for delete to authenticated
  using (equipo_id is null or not public.fn_soy_interno());

-- ── 2. Historial de pacientes ──
create table if not exists public.paciente_historial (
  id           bigint generated always as identity primary key,
  paciente_id  uuid not null references public.pacientes(id) on delete cascade,
  equipo_id    uuid,
  autor_id     uuid,
  autor_nombre text,
  autor_rol    text,
  accion       text not null,                       -- creo | modifico | elimino
  seccion      text not null,                       -- ficha | evolucion | examen | imagen | pendiente
  cambios      jsonb not null default '{}'::jsonb,  -- campo → [antes, después]
  fecha        timestamptz not null default now()
);
create index if not exists paciente_historial_paciente on public.paciente_historial (paciente_id, id desc);
create index if not exists paciente_historial_equipo   on public.paciente_historial (equipo_id, id desc);

-- Lo ve quien puede ver al paciente. Desde la app no se escribe.
alter table public.paciente_historial enable row level security;
drop policy if exists paciente_historial_ver on public.paciente_historial;
create policy paciente_historial_ver on public.paciente_historial for select to authenticated
  using (public.puedo_ver_paciente(paciente_id, auth.uid()));
revoke all on public.paciente_historial from anon, authenticated;
grant select on public.paciente_historial to authenticated;

create or replace function public.fn_historial_paciente()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare
  v_antes jsonb; v_despues jsonb; v_cambios jsonb := '{}'; v_campos text[]; v_campo text;
  v_seccion text; v_paciente uuid; v_a jsonb; v_d jsonb; v_max int;
begin
  -- Un problema al anotar nunca debe impedir guardar al paciente.
  begin
    if tg_op <> 'INSERT' then v_antes := to_jsonb(old); end if;
    if tg_op <> 'DELETE' then v_despues := to_jsonb(new); end if;

    if tg_table_name = 'pacientes' then
      v_seccion := 'ficha';
      v_paciente := (v_despues ->> 'id')::uuid;
      v_campos := array['iniciales','ficha_clinica','rut','edad','sexo','cama','servicio','diagnostico','plan_manejo','historia',
                        'antecedentes','alergias','estado','estado_clinico','fecha_ingreso','fecha_alta','operado',
                        'cirugias_realizadas','equipo_id','medico_id','encargados','restringido_a','especialidades'];
    else
      v_paciente := (coalesce(v_despues, v_antes) ->> 'paciente_id')::uuid;
      if tg_table_name = 'evoluciones' then
        v_seccion := 'evolucion'; v_campos := array['texto','tipo','fecha_evolucion'];
      elsif tg_table_name = 'examenes' then
        v_seccion := 'examen'; v_campos := array['nombre','tipo','resultado','fecha_examen','datos_estructurados'];
      elsif tg_table_name = 'paciente_imagenes' then
        v_seccion := 'imagen'; v_campos := array['descripcion','fecha'];
      else
        v_seccion := 'pendiente'; v_campos := array['texto','titulo','descripcion','estado','prioridad','fecha_objetivo','encargados'];
      end if;
    end if;
    -- Sin paciente no hay nada que anotar. Tampoco cuando se está eliminando
    -- el paciente completo.
    if v_paciente is null or not exists (select 1 from public.pacientes where id = v_paciente) then
      return coalesce(new, old);
    end if;

    -- Al crear basta un extracto: el texto completo está en la ficha.
    v_max := case when tg_op = 'INSERT' then 300 else 6000 end;
    foreach v_campo in array v_campos loop
      v_a := nullif(v_antes -> v_campo, 'null'::jsonb);
      v_d := nullif(v_despues -> v_campo, 'null'::jsonb);
      if v_a is distinct from v_d then
        if jsonb_typeof(v_a) = 'string' then v_a := to_jsonb(left(v_a #>> '{}', v_max)); end if;
        if jsonb_typeof(v_d) = 'string' then v_d := to_jsonb(left(v_d #>> '{}', v_max)); end if;
        v_cambios := v_cambios || jsonb_build_object(v_campo, jsonb_build_array(v_a, v_d));
      end if;
    end loop;
    if v_cambios = '{}'::jsonb and tg_op = 'UPDATE' then return new; end if;   -- p. ej. solo cambió el orden en la lista

    insert into public.paciente_historial (paciente_id, equipo_id, autor_id, autor_nombre, autor_rol, accion, seccion, cambios)
    select v_paciente, p.equipo_id, auth.uid(), a.nombre, a.rol,
           case tg_op when 'INSERT' then 'creo' when 'UPDATE' then 'modifico' else 'elimino' end, v_seccion, v_cambios
      from public.pacientes p left join public.perfiles a on a.id = auth.uid()
     where p.id = v_paciente;
  exception when others then
    raise warning 'historial de pacientes: %', sqlerrm;
  end;
  return coalesce(new, old);
end;
$$;
revoke execute on function public.fn_historial_paciente() from public, anon, authenticated;

drop trigger if exists trg_historial on public.pacientes;
create trigger trg_historial after insert or update on public.pacientes
  for each row execute function public.fn_historial_paciente();
do $$
declare t text;
begin
  foreach t in array array['evoluciones','examenes','paciente_imagenes','pendientes'] loop
    if exists (select 1 from information_schema.columns where table_schema = 'public'
               and table_name = t and column_name = 'paciente_id') then
      execute format('drop trigger if exists trg_historial on public.%I', t);
      execute format('create trigger trg_historial after insert or update or delete on public.%I
                      for each row execute function public.fn_historial_paciente()', t);
    end if;
  end loop;
end $$;

-- ── 3. Especialidad de cada protocolo ──
-- Vacío = Urología: todos los que existen se subieron desde UroSearch.
alter table public.protocolos add column if not exists especialidad text;
drop policy if exists protocolos_clasificar on public.protocolos;
create policy protocolos_clasificar on public.protocolos for update to authenticated
  using (public.fn_es_admin()) with check (public.fn_es_admin());

commit;

select 'Listo: internos, historial y protocolos por especialidad' as resultado;
