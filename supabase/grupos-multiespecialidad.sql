-- ════════════════════════════════════════════════════════════════════
-- grupos-multiespecialidad.sql — Equipos con varias especialidades
--
-- En un equipo marcado como multiespecialidad:
--   · todos los miembros VEN a los pacientes del equipo, como siempre;
--   · solo la especialidad a cargo (pueden ser varias) los modifica;
--   · las demás pueden dejar una nota de interconsulta firmada.
-- Los equipos que ya existen NO cambian: todo parte apagado.
--
-- Requiere haber corrido antes seguridad-equipos.sql.
-- Se puede correr más de una vez. Si algo falla, no queda nada a medias.
-- Para volver atrás: supabase/grupos-multiespecialidad-deshacer.sql
-- ════════════════════════════════════════════════════════════════════

begin;

alter table public.equipos   add column if not exists multiespecialidad boolean not null default false;
alter table public.pacientes add column if not exists especialidades text[];

-- ── 1. Especialidad escrita en el perfil → clave para comparar ──
-- "Residente Urología" y "Urología" son la misma. Misma regla que
-- claveEspecialidad() en src/multiespecialidad.js: si cambia una, cambia la otra.
create or replace function public.fn_clave_especialidad(p_texto text)
returns text language plpgsql immutable set search_path to 'public' as $$
declare t text;
begin
  t := btrim(translate(lower(coalesce(p_texto, '')), 'áéíóúüñ', 'aeiouun'));
  t := btrim(regexp_replace(t, '^residente( de| en)?( |$)', ''));
  if t = '' or t ~ '^(intern[oa]|otr[oa])( |/|$)' then return null; end if;
  if t ~ '^urolog' then return 'urologia'; end if;
  if t in ('cirugia', 'cirujano', 'cirujana') then return 'cirugia general'; end if;
  return t;
end;
$$;

create or replace function public.fn_especialidad_de(p_user uuid)
returns text language sql stable security definer set search_path to 'public' as $$
  select public.fn_clave_especialidad(especialidad) from public.perfiles where id = p_user;
$$;
revoke execute on function public.fn_especialidad_de(uuid) from public, anon, authenticated;

-- ── 2. ¿Puedo modificar a este paciente? ──
-- Solo limita dentro de un equipo multiespecialidad. Un paciente sin
-- especialidad asignada lo puede modificar cualquiera del equipo, para que
-- nadie quede con un paciente bloqueado.
create or replace function public.fn_puedo_escribir_paciente(p_medico uuid, p_equipo uuid, p_especialidades text[])
returns boolean language sql stable security definer set search_path to 'public' as $$
  select p_equipo is null
      or p_medico = auth.uid()
      or coalesce(cardinality(p_especialidades), 0) = 0
      or not exists (select 1 from public.equipos where id = p_equipo and multiespecialidad)
      or coalesce(public.fn_especialidad_de(auth.uid()) = any (p_especialidades), false);
$$;

create or replace function public.fn_puedo_escribir_en(p_paciente text)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.pacientes p
    where p.id::text = p_paciente
      and public.fn_puedo_escribir_paciente(p.medico_id, p.equipo_id, p.especialidades));
$$;
revoke execute on function public.fn_puedo_escribir_paciente(uuid, uuid, text[]) from public, anon;
revoke execute on function public.fn_puedo_escribir_en(text) from public, anon;
grant  execute on function public.fn_puedo_escribir_paciente(uuid, uuid, text[]) to authenticated;
grant  execute on function public.fn_puedo_escribir_en(text) to authenticated;

-- ── 3. Límites que se suman a las reglas actuales, sin reemplazarlas ──
drop policy if exists multi_pacientes_editar on public.pacientes;
create policy multi_pacientes_editar on public.pacientes as restrictive for update to authenticated
  using (public.fn_puedo_escribir_paciente(medico_id, equipo_id, especialidades)) with check (true);

-- Las notas de interconsulta y los protocolos operatorios que deja el logbook
-- van firmados por su autor y no modifican la ficha: esos sí se permiten.
drop policy if exists multi_evoluciones_crear on public.evoluciones;
create policy multi_evoluciones_crear on public.evoluciones as restrictive for insert to authenticated
  with check (coalesce(tipo in ('interconsulta', 'protocolo'), false) or public.fn_puedo_escribir_en(paciente_id::text));

drop policy if exists multi_examenes_crear on public.examenes;
create policy multi_examenes_crear on public.examenes as restrictive for insert to authenticated
  with check (public.fn_puedo_escribir_en(paciente_id::text));

drop policy if exists multi_imagenes_crear on public.paciente_imagenes;
create policy multi_imagenes_crear on public.paciente_imagenes as restrictive for insert to authenticated
  with check (public.fn_puedo_escribir_en(paciente_id::text));

drop policy if exists multi_archivos_crear on storage.objects;
create policy multi_archivos_crear on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'paciente-imagenes' or public.fn_puedo_escribir_en(split_part(name, '/', 1)));
drop policy if exists multi_archivos_borrar on storage.objects;
create policy multi_archivos_borrar on storage.objects as restrictive for delete to authenticated
  using (bucket_id <> 'paciente-imagenes' or public.fn_puedo_escribir_en(split_part(name, '/', 1)));

-- Si la tabla limita los tipos de evolución, se agrega el nuevo.
do $$
declare r record;
begin
  for r in select conname, pg_get_expr(conbin, conrelid) as expr from pg_constraint
           where conrelid = 'public.evoluciones'::regclass and contype = 'c'
             and pg_get_expr(conbin, conrelid) ~ '\mtipo\M'
             and pg_get_expr(conbin, conrelid) !~ 'interconsulta' loop
    execute format('alter table public.evoluciones drop constraint %I', r.conname);
    execute format('alter table public.evoluciones add constraint %I check ((%s) or tipo = ''interconsulta'')', r.conname, r.expr);
  end loop;
end $$;

-- ── 4. Asignar la especialidad sola, al crear o al traer un paciente ──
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
drop trigger if exists trg_paciente_especialidad on public.pacientes;
create trigger trg_paciente_especialidad before insert or update of equipo_id on public.pacientes
  for each row execute function public.fn_paciente_especialidad();

-- Al activar el modo, cada paciente del equipo queda a cargo de la
-- especialidad de quien lo creó.
create or replace function public.fn_equipo_multiespecialidad()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.multiespecialidad and not old.multiespecialidad then
    update public.pacientes p
       set especialidades = array[public.fn_especialidad_de(p.medico_id)]
     where p.equipo_id = new.id
       and coalesce(cardinality(p.especialidades), 0) = 0
       and public.fn_especialidad_de(p.medico_id) is not null;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_equipo_multiespecialidad on public.equipos;
create trigger trg_equipo_multiespecialidad after update of multiespecialidad on public.equipos
  for each row execute function public.fn_equipo_multiespecialidad();

commit;

select 'Listo: grupos multiespecialidad disponibles' as resultado;
