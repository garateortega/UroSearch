-- ════════════════════════════════════════════════════════════════════
-- grupos-secciones.sql — Reglas multiespecialidad fuera de la ficha
--
-- En un equipo marcado como multiespecialidad, quien creó el registro o la
-- especialidad a cargo lo modifica; los demás lo ven. Excepciones:
--   · cirugías: Anestesiología puede cambiar siempre hora, pabellón y estado;
--   · interconsultas: cualquiera las marca como resueltas o pendientes;
--   · comités: cualquiera los edita, pero no cualquiera los borra;
--   · ingresos: cualquiera los cambia de carpeta.
-- Pendientes y notas no cambian. Los demás equipos y lo personal, tampoco.
--
-- Requiere haber corrido antes varias-especialidades.sql.
-- Se puede correr más de una vez. Si algo falla, no queda nada a medias.
-- Para volver atrás: supabase/grupos-secciones-deshacer.sql
-- ════════════════════════════════════════════════════════════════════

begin;

do $$
begin
  if to_regprocedure('public.fn_especialidades_de(uuid)') is null
     or to_regprocedure('public.fn_puedo_escribir_paciente(uuid,uuid,text[])') is null then
    raise exception 'Primero corre grupos-multiespecialidad.sql y varias-especialidades.sql. No se cambió nada.';
  end if;
end $$;

create or replace function public.fn_equipo_es_multi(p_equipo uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.equipos where id = p_equipo and multiespecialidad);
$$;
create or replace function public.fn_soy_anestesia()
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from unnest(public.fn_especialidades_de(auth.uid())) c where c ~ '^anestesi');
$$;
revoke execute on function public.fn_equipo_es_multi(uuid) from public, anon;
revoke execute on function public.fn_soy_anestesia() from public, anon;
grant  execute on function public.fn_equipo_es_multi(uuid) to authenticated;
grant  execute on function public.fn_soy_anestesia() to authenticated;

-- ── 1. Quién modifica y quién borra ──
-- Argumento: la columna con el autor del registro. No es SECURITY DEFINER a
-- propósito: así solo limita a las personas, y no a los procesos de la base.
create or replace function public.fn_multi_proteger()
returns trigger language plpgsql set search_path to 'public' as $$
declare
  v_antes jsonb := to_jsonb(old);
  v_despues jsonb;
  v_libres text[] := array['updated_at', 'fecha_actualizacion'];
begin
  if current_user not in ('authenticated', 'anon') or not public.fn_equipo_es_multi(old.equipo_id) then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  -- Editar no cambia quién lo creó.
  if tg_op = 'UPDATE' then
    new := jsonb_populate_record(new, jsonb_build_object(tg_argv[0], v_antes -> tg_argv[0]));
  end if;

  if public.fn_puedo_escribir_paciente((v_antes ->> tg_argv[0])::uuid, old.equipo_id, old.especialidades) then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    v_despues := to_jsonb(new);
    if tg_table_name = 'comites' then
      if new.equipo_id is not distinct from old.equipo_id
         and new.especialidades is not distinct from old.especialidades then return new; end if;
    else
      if tg_table_name = 'interconsultas' then v_libres := v_libres || array['estado'];
      elsif tg_table_name = 'ingresos' then v_libres := v_libres || array['carpeta'];
      elsif tg_table_name = 'cirugias' and public.fn_soy_anestesia() then
        v_libres := v_libres || array['hora', 'pabellon', 'estado'];
      end if;
      if (v_despues - v_libres) = (v_antes - v_libres) then return new; end if;
    end if;
  end if;

  raise exception 'Está a cargo de otra especialidad: no puedes hacer este cambio.' using errcode = '42501';
end;
$$;

-- ── 2. A cargo de quién queda un registro nuevo: la especialidad activa ──
create or replace function public.fn_multi_asignar()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare v_esp text;
begin
  if tg_op = 'UPDATE' then
    if new.equipo_id is not distinct from old.equipo_id then return new; end if;
    new.especialidades := null;
  end if;
  if new.equipo_id is null then new.especialidades := null; return new; end if;
  if coalesce(cardinality(new.especialidades), 0) = 0 and public.fn_equipo_es_multi(new.equipo_id) then
    select public.fn_clave_especialidad(coalesce(especialidad_activa, especialidad)) into v_esp
      from public.perfiles where id = coalesce(auth.uid(), (to_jsonb(new) ->> tg_argv[0])::uuid);
    if v_esp is not null then new.especialidades := array[v_esp]; end if;
  end if;
  return new;
end;
$$;

-- ── 3. Tablas, con la columna de su autor ──
create or replace function public.fn_multi_tablas()
returns table (tabla text, autor text) language sql immutable set search_path to 'public' as $$
  select * from (values ('cirugias', 'cirujano_id'), ('ingresos', 'user_id'), ('interconsultas', 'user_id'),
    ('comites', 'user_id'), ('seguimiento_pacientes', 'user_id'), ('seguimiento_protocolos', 'user_id'),
    ('cateteres', 'creado_por')) t(tabla, autor)
  where to_regclass('public.' || t.tabla) is not null;
$$;

-- Lo que ya existe queda a cargo de la especialidad de quien lo creó.
create or replace function public.fn_multi_rellenar(p_equipo uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
declare r record;
begin
  for r in select * from public.fn_multi_tablas() loop
    execute format(
      'update public.%I t set especialidades = array[public.fn_especialidad_de(t.%I)]
        where t.equipo_id = $1 and coalesce(cardinality(t.especialidades), 0) = 0
          and public.fn_especialidad_de(t.%I) is not null', r.tabla, r.autor, r.autor) using p_equipo;
  end loop;
end;
$$;
revoke execute on function public.fn_multi_tablas() from public, anon, authenticated;
revoke execute on function public.fn_multi_rellenar(uuid) from public, anon, authenticated;

do $$
declare r record;
begin
  for r in select * from public.fn_multi_tablas() loop
    execute format('alter table public.%I add column if not exists especialidades text[]', r.tabla);
    execute format('drop trigger if exists trg_multi_a_proteger on public.%I', r.tabla);
    execute format('create trigger trg_multi_a_proteger before update or delete on public.%I
      for each row execute function public.fn_multi_proteger(%L)', r.tabla, r.autor);
    execute format('drop trigger if exists trg_multi_b_asignar on public.%I', r.tabla);
    execute format('create trigger trg_multi_b_asignar before insert or update of equipo_id on public.%I
      for each row execute function public.fn_multi_asignar(%L)', r.tabla, r.autor);
  end loop;
end $$;

-- ── 4. Al activar el modo, se asignan los pacientes y también lo demás ──
create or replace function public.fn_equipo_multiespecialidad()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.multiespecialidad and not old.multiespecialidad then
    update public.pacientes p
       set especialidades = array[public.fn_especialidad_de(p.medico_id)]
     where p.equipo_id = new.id
       and coalesce(cardinality(p.especialidades), 0) = 0
       and public.fn_especialidad_de(p.medico_id) is not null;
    perform public.fn_multi_rellenar(new.id);
  end if;
  return new;
end;
$$;

-- Los equipos que ya tenían el modo activado.
select public.fn_multi_rellenar(id) from public.equipos where multiespecialidad;

commit;

select 'Listo: reglas multiespecialidad en ' || count(*) || ' de 7 secciones' as resultado
  from information_schema.triggers
 where trigger_schema = 'public' and trigger_name = 'trg_multi_a_proteger' and event_manipulation = 'UPDATE';
