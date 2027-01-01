-- ════════════════════════════════════════════════════════════════════
-- turno-urgencia.sql — Turno de urgencia y entrega de turno (Cirugía)
--
-- Crea dos tablas nuevas:
--   · turno_pacientes: los pacientes que está viendo el turno;
--   · turno_entregas:  cada entrega guardada, y quién la recibió.
-- Un registro de un equipo lo ven y lo editan sus miembros; uno personal, solo
-- su autor. Una entrega guardada no se modifica: solo se marca como recibida.
-- No cambia ninguna tabla que ya exista.
--
-- Requiere haber corrido antes seguridad-equipos.sql.
-- Se puede correr más de una vez. Si algo falla, no queda nada a medias.
-- Para volver atrás: supabase/turno-urgencia-deshacer.sql (borra esos datos).
-- ════════════════════════════════════════════════════════════════════

begin;

do $$
begin
  if to_regprocedure('public.es_miembro_de_equipo(uuid,uuid)') is null then
    raise exception 'Primero corre seguridad-equipos.sql. No se cambió nada.';
  end if;
end $$;

-- ── 1. Pacientes del turno ──
create table if not exists public.turno_pacientes (
  id              uuid primary key default gen_random_uuid(),
  equipo_id       uuid references public.equipos(id) on delete cascade,
  creado_por      uuid not null default auth.uid(),
  creado_en       timestamptz not null default now(),
  actualizado_por uuid,
  actualizado_en  timestamptz not null default now(),
  iniciales       text not null,
  edad            int,
  rut             text,
  ficha_clinica   text,
  ubicacion       text,
  diagnostico     text,
  antecedentes    text,                                  -- alergias, anticoagulantes y otros
  prioridad       text not null default 'urgente',       -- inmediata | urgente | puede_esperar
  conducta        text not null default 'evaluacion',    -- evaluacion | pabellon | operado | observacion | hospitalizado | alta
  plan            text,
  vigilar         text,                                  -- a qué estar atento y qué hacer
  acciones        jsonb not null default '[]'::jsonb,    -- [{ t, ok }]
  procedimiento   text,
  lateralidad     text,
  fecha_pabellon  date,
  hora_pabellon   text,
  pabellon        text,
  cirujano        text,
  preparacion     jsonb not null default '{}'::jsonb,    -- qué está listo para pabellón
  cirugia_id      text,                                  -- su cirugía en la tabla quirúrgica
  paciente_id     text,                                  -- su ficha en Pacientes
  cerrado_en      timestamptz                            -- salió del turno
);
create index if not exists turno_pacientes_equipo on public.turno_pacientes (equipo_id, cerrado_en);
create index if not exists turno_pacientes_autor  on public.turno_pacientes (creado_por, cerrado_en);

-- ── 2. Entregas ──
create table if not exists public.turno_entregas (
  id              uuid primary key default gen_random_uuid(),
  equipo_id       uuid references public.equipos(id) on delete cascade,
  autor_id        uuid not null default auth.uid(),
  autor_nombre    text,
  creado_en       timestamptz not null default now(),
  turno           text not null,
  recibe          text,
  novedades       text,
  pacientes       jsonb not null default '[]'::jsonb,    -- copia de la lista en ese momento
  recibido_por    uuid,
  recibido_nombre text,
  recibido_en     timestamptz
);
create index if not exists turno_entregas_equipo on public.turno_entregas (equipo_id, creado_en desc);
create index if not exists turno_entregas_autor  on public.turno_entregas (autor_id, creado_en desc);

-- ── 3. Quién ve y quién escribe ──
alter table public.turno_pacientes enable row level security;
alter table public.turno_entregas  enable row level security;
revoke all on public.turno_pacientes, public.turno_entregas from anon, authenticated;
grant select, insert, update, delete on public.turno_pacientes to authenticated;
grant select, insert, delete on public.turno_entregas to authenticated;

drop policy if exists turno_pacientes_ver on public.turno_pacientes;
create policy turno_pacientes_ver on public.turno_pacientes for select to authenticated
  using (case when equipo_id is null then creado_por = auth.uid()
              else public.es_miembro_de_equipo(equipo_id, auth.uid()) end);
drop policy if exists turno_pacientes_crear on public.turno_pacientes;
create policy turno_pacientes_crear on public.turno_pacientes for insert to authenticated
  with check (creado_por = auth.uid()
              and (equipo_id is null or public.es_miembro_de_equipo(equipo_id, auth.uid())));
drop policy if exists turno_pacientes_editar on public.turno_pacientes;
create policy turno_pacientes_editar on public.turno_pacientes for update to authenticated
  using (case when equipo_id is null then creado_por = auth.uid()
              else public.es_miembro_de_equipo(equipo_id, auth.uid()) end);
drop policy if exists turno_pacientes_borrar on public.turno_pacientes;
create policy turno_pacientes_borrar on public.turno_pacientes for delete to authenticated
  using (creado_por = auth.uid()
         and (equipo_id is null or public.es_miembro_de_equipo(equipo_id, auth.uid())));

drop policy if exists turno_entregas_ver on public.turno_entregas;
create policy turno_entregas_ver on public.turno_entregas for select to authenticated
  using (case when equipo_id is null then autor_id = auth.uid()
              else public.es_miembro_de_equipo(equipo_id, auth.uid()) end);
drop policy if exists turno_entregas_crear on public.turno_entregas;
create policy turno_entregas_crear on public.turno_entregas for insert to authenticated
  with check (autor_id = auth.uid()
              and (equipo_id is null or public.es_miembro_de_equipo(equipo_id, auth.uid())));
-- Se puede borrar mientras nadie la haya recibido.
drop policy if exists turno_entregas_borrar on public.turno_entregas;
create policy turno_entregas_borrar on public.turno_entregas for delete to authenticated
  using (autor_id = auth.uid() and recibido_en is null);

-- ── 4. Datos que pone la base y no la app ──
create or replace function public.fn_turno_paciente()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if tg_op = 'UPDATE' then
    new.id := old.id;
    new.equipo_id := old.equipo_id;
    new.creado_por := old.creado_por;
    new.creado_en := old.creado_en;
  end if;
  new.actualizado_por := auth.uid();
  new.actualizado_en := now();
  return new;
end;
$$;
drop trigger if exists trg_turno_paciente on public.turno_pacientes;
create trigger trg_turno_paciente before insert or update on public.turno_pacientes
  for each row execute function public.fn_turno_paciente();

create or replace function public.fn_turno_entrega()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  new.creado_en := now();
  new.autor_nombre := (select nombre from public.perfiles where id = new.autor_id);
  new.recibido_por := null; new.recibido_nombre := null; new.recibido_en := null;
  return new;
end;
$$;
drop trigger if exists trg_turno_entrega on public.turno_entregas;
create trigger trg_turno_entrega before insert on public.turno_entregas
  for each row execute function public.fn_turno_entrega();

-- La recibe otro miembro del equipo, una sola vez.
create or replace function public.turno_recibir(p_entrega uuid)
returns public.turno_entregas language plpgsql security definer set search_path to 'public' as $$
declare v public.turno_entregas%rowtype;
begin
  select * into v from public.turno_entregas where id = p_entrega for update;
  if not found or v.equipo_id is null or not public.es_miembro_de_equipo(v.equipo_id, auth.uid()) then
    raise exception 'Esa entrega ya no existe o no es de tu equipo.';
  end if;
  if v.autor_id = auth.uid() then raise exception 'La tiene que recibir otra persona del equipo.'; end if;
  if v.recibido_en is not null then raise exception 'Ya la recibió %.', coalesce(v.recibido_nombre, 'otra persona'); end if;
  update public.turno_entregas
     set recibido_por = auth.uid(), recibido_en = now(),
         recibido_nombre = (select nombre from public.perfiles where id = auth.uid())
   where id = p_entrega returning * into v;
  return v;
end;
$$;
revoke execute on function public.turno_recibir(uuid) from public, anon;
grant  execute on function public.turno_recibir(uuid) to authenticated;
revoke execute on function public.fn_turno_paciente() from public, anon, authenticated;
revoke execute on function public.fn_turno_entrega() from public, anon, authenticated;

commit;

-- La app reconoce las tablas nuevas de inmediato.
notify pgrst, 'reload schema';

select 'Listo: turno de urgencia disponible' as resultado;
