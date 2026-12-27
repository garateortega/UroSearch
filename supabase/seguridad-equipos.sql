-- ════════════════════════════════════════════════════════════════════
-- seguridad-equipos.sql — Cierra accesos indebidos a equipos y pacientes
--
-- Compartido por UroSearch y Camvebra (usan la misma base).
-- No borra ni modifica datos: solo cambia reglas de acceso.
-- Se puede correr más de una vez. Si algo falla, no queda nada a medias.
-- Para volver atrás: supabase/seguridad-equipos-deshacer.sql
-- ════════════════════════════════════════════════════════════════════

begin;

-- ── 0. Comprobar que la base es la esperada antes de tocar nada ──
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public'
                 and tablename = 'pacientes' and policyname = 'pacientes_select') then
    raise exception 'Falta la política pacientes_select. No se cambió nada: avísame antes de seguir.';
  end if;
  if to_regprocedure('public.fn_comparte_equipo(uuid)') is null
     or to_regprocedure('public.fn_es_miembro_equipo(uuid)') is null then
    raise exception 'Falta una función de equipos. No se cambió nada: avísame antes de seguir.';
  end if;
end $$;

-- ── 1. Una cuenta suspendida o sin aprobar no accede a los equipos ──
-- Hasta ahora bastaba con seguir en la lista de miembros.
create or replace function public.es_miembro_de_equipo(p_equipo_id uuid, p_user_id uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (
    select 1 from public.miembros_equipo m
    join public.perfiles p on p.id = m.user_id
    where m.equipo_id = p_equipo_id and m.user_id = p_user_id and p.estado = 'aprobado'
  );
$$;

create or replace function public.fn_es_miembro_equipo(p_equipo uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.es_miembro_de_equipo(p_equipo, auth.uid());
$$;

create or replace function public.fn_es_admin()
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.perfiles
                 where id = auth.uid() and rol = 'admin' and estado = 'aprobado');
$$;

-- ── 2. A un equipo solo se entra con una invitación vigente ──
-- Desde la app nadie se agrega a sí mismo ni agrega a otros: aceptar pasa por
-- responder_invitacion. Lo único directo es el dueño, al crear su equipo.
drop policy if exists "Agregar miembros a equipo propio" on public.miembros_equipo;
create policy "Agregar miembros a equipo propio" on public.miembros_equipo
  for insert to authenticated
  with check (user_id = auth.uid() and public.es_dueno_de_equipo(equipo_id, auth.uid()));

-- La app no modifica filas de miembros ni de invitaciones directamente. Con
-- estas reglas se podía cambiar el equipo de una invitación, o el usuario de
-- una fila de miembro.
drop policy if exists "Actualizar miembros de equipo propio" on public.miembros_equipo;
drop policy if exists "Responder invitaciones propias" on public.invitaciones;

-- Una invitación sirve una sola vez: quien fue expulsado no puede volver a
-- usar la que ya había aceptado.
create or replace function public.responder_invitacion(p_invitacion_id uuid, p_respuesta text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare
  v_inv public.invitaciones%rowtype;
begin
  if p_respuesta is null or p_respuesta not in ('aceptada', 'rechazada') then
    raise exception 'Respuesta inválida: %', p_respuesta;
  end if;

  select * into v_inv from public.invitaciones where id = p_invitacion_id for update;

  if not found then
    raise exception 'La invitación no existe';
  end if;
  if auth.uid() is null or v_inv.invitado_id <> auth.uid() then
    raise exception 'Esta invitación no es tuya';
  end if;
  -- Doble toque en el botón: ya quedó respondida igual, no es un error.
  if v_inv.estado = p_respuesta and (p_respuesta = 'rechazada' or exists (
       select 1 from public.miembros_equipo
       where equipo_id = v_inv.equipo_id and user_id = auth.uid())) then
    return;
  end if;
  if v_inv.estado is distinct from 'pendiente' then
    raise exception 'Esta invitación ya fue respondida. Pide una nueva al dueño del equipo.';
  end if;

  update public.invitaciones
     set estado = p_respuesta, fecha_respuesta = now()
   where id = p_invitacion_id;

  if p_respuesta = 'aceptada' then
    insert into public.miembros_equipo (equipo_id, user_id, rol_equipo)
    values (v_inv.equipo_id, auth.uid(), 'miembro')
    on conflict do nothing;
  end if;
end;
$$;

revoke execute on function public.responder_invitacion(uuid, text) from public, anon;
grant  execute on function public.responder_invitacion(uuid, text) to authenticated;
-- Buscar cuentas por correo exige haber iniciado sesión.
revoke execute on function public.buscar_perfil_por_correo(text) from public, anon;
grant  execute on function public.buscar_perfil_por_correo(text) to authenticated;

-- ── 3. "Quién lo ve dentro del equipo" se cumple también en la base ──
-- Había dos reglas de lectura y la más amplia anulaba la restricción.
drop policy if exists "Ver pacientes propios o de mi equipo" on public.pacientes;

drop policy if exists "Modificar pacientes propios o de equipo" on public.pacientes;
create policy "Modificar pacientes propios o de equipo" on public.pacientes
  for update to authenticated
  using (auth.uid() = medico_id
         or (equipo_id is not null and public.es_miembro_de_equipo(equipo_id, auth.uid())
             and (restringido_a is null or cardinality(restringido_a) = 0
                  or auth.uid() = any (restringido_a))));

-- Evoluciones y exámenes siguen la misma restricción que su paciente.
create or replace function public.puedo_ver_paciente(p_paciente_id uuid, p_user_id uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (
    select 1 from public.pacientes p
    where p.id = p_paciente_id
      and (p.medico_id = p_user_id
           or (p.equipo_id is not null and public.es_miembro_de_equipo(p.equipo_id, p_user_id)
               and (p.restringido_a is null or cardinality(p.restringido_a) = 0
                    or p_user_id = any (p.restringido_a))))
  );
$$;

-- Quien restringe un paciente no se deja fuera a sí mismo por olvido.
create or replace function public.fn_paciente_restringir()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if auth.uid() is not null and cardinality(new.restringido_a) > 0
     and new.restringido_a is distinct from old.restringido_a
     and new.medico_id is distinct from auth.uid()
     and not (auth.uid() = any (new.restringido_a)) then
    new.restringido_a := new.restringido_a || auth.uid();
  end if;
  return new;
end;
$$;
drop trigger if exists trg_paciente_restringir on public.pacientes;
create trigger trg_paciente_restringir before update of restringido_a on public.pacientes
  for each row execute function public.fn_paciente_restringir();

-- ── 4. No se puede meter información en un equipo ajeno ──
create or replace function public.fn_exigir_equipo_propio()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  -- Solo revisa lo que llega desde la app; las funciones internas no se tocan.
  if current_user not in ('authenticated', 'anon') or new.equipo_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    if new.equipo_id is not distinct from old.equipo_id then return new; end if;
  end if;
  if not (public.es_miembro_de_equipo(new.equipo_id, auth.uid())
          or public.es_dueno_de_equipo(new.equipo_id, auth.uid())
          or public.fn_es_admin()) then
    raise exception 'No perteneces a ese equipo.' using errcode = '42501';
  end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['pacientes','cirugias','pendientes','notas','ingresos','interconsultas',
                           'carpetas_ingresos','registros_estudio','seguimiento_pacientes','seguimiento_protocolos'] loop
    if exists (select 1 from information_schema.columns where table_schema = 'public'
               and table_name = t and column_name = 'equipo_id' and data_type = 'uuid') then
      execute format('drop trigger if exists trg_exigir_equipo_propio on public.%I', t);
      execute format('create trigger trg_exigir_equipo_propio before insert or update on public.%I
                      for each row execute function public.fn_exigir_equipo_propio()', t);
    end if;
  end loop;
end $$;

-- ── 5. Nadie cambia sus propios permisos ──
-- El perfil lo crea el registro, no la app. Una cuenta eliminada podía volver
-- a crearse un perfil con el rol que quisiera.
drop policy if exists perfiles_insert_propio on public.perfiles;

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
drop trigger if exists trg_perfil_proteger_permisos on public.perfiles;
create trigger trg_perfil_proteger_permisos before update on public.perfiles
  for each row execute function public.fn_perfil_proteger_permisos();

-- ── 6. Avisos y logbook compartido: solo a compañeros de equipo ──
-- Antes cualquier cuenta podía mandarle un aviso con cualquier texto a cualquiera.
drop policy if exists notif_insert_autenticados on public.notificaciones;
create policy notif_insert_autenticados on public.notificaciones
  for insert to authenticated
  with check (user_id = auth.uid() or public.fn_comparte_equipo(user_id) or public.fn_es_admin());

drop policy if exists logbook_comp_crear on public.logbook_compartido;
create policy logbook_comp_crear on public.logbook_compartido
  for insert to authenticated
  with check (de_user_id = auth.uid()
              and (para_user_id = auth.uid() or public.fn_comparte_equipo(para_user_id)));

commit;

select 'Listo: seguridad de equipos aplicada' as resultado;
