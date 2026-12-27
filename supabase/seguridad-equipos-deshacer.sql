-- Deshace seguridad-equipos.sql y deja las reglas como estaban antes.
-- Úsalo solo si algo de la app deja de funcionar: vuelve a abrir los accesos.
begin;

create or replace function public.es_miembro_de_equipo(p_equipo_id uuid, p_user_id uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.miembros_equipo where equipo_id = p_equipo_id and user_id = p_user_id);
$$;
create or replace function public.fn_es_miembro_equipo(p_equipo uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.miembros_equipo m where m.equipo_id = p_equipo and m.user_id = auth.uid());
$$;
create or replace function public.fn_es_admin()
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and rol = 'admin');
$$;
create or replace function public.puedo_ver_paciente(p_paciente_id uuid, p_user_id uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.pacientes p where p.id = p_paciente_id
    and (p.medico_id = p_user_id
         or (p.equipo_id is not null and public.es_miembro_de_equipo(p.equipo_id, p_user_id))));
$$;
create or replace function public.responder_invitacion(p_invitacion_id uuid, p_respuesta text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare v_equipo uuid; v_invitado uuid;
begin
  if p_respuesta not in ('aceptada', 'rechazada') then raise exception 'Respuesta inválida: %', p_respuesta; end if;
  select equipo_id, invitado_id into v_equipo, v_invitado from public.invitaciones where id = p_invitacion_id;
  if v_invitado is null then raise exception 'La invitación no existe'; end if;
  if v_invitado <> auth.uid() then raise exception 'Esta invitación no es tuya'; end if;
  update public.invitaciones set estado = p_respuesta, fecha_respuesta = now() where id = p_invitacion_id;
  if p_respuesta = 'aceptada' then
    insert into public.miembros_equipo (equipo_id, user_id, rol_equipo)
    values (v_equipo, auth.uid(), 'miembro') on conflict do nothing;
  end if;
end;
$$;
grant execute on function public.responder_invitacion(uuid, text) to public, anon;
grant execute on function public.buscar_perfil_por_correo(text) to public, anon;

drop policy if exists "Agregar miembros a equipo propio" on public.miembros_equipo;
create policy "Agregar miembros a equipo propio" on public.miembros_equipo for insert
  with check (auth.uid() = user_id or public.es_dueno_de_equipo(equipo_id, auth.uid()));
drop policy if exists "Actualizar miembros de equipo propio" on public.miembros_equipo;
create policy "Actualizar miembros de equipo propio" on public.miembros_equipo for update
  using (public.es_dueno_de_equipo(equipo_id, auth.uid()));
drop policy if exists "Responder invitaciones propias" on public.invitaciones;
create policy "Responder invitaciones propias" on public.invitaciones for update using (auth.uid() = invitado_id);

drop policy if exists "Ver pacientes propios o de mi equipo" on public.pacientes;
create policy "Ver pacientes propios o de mi equipo" on public.pacientes for select
  using (auth.uid() = medico_id or (equipo_id is not null and public.es_miembro_de_equipo(equipo_id, auth.uid())));
drop policy if exists "Modificar pacientes propios o de equipo" on public.pacientes;
create policy "Modificar pacientes propios o de equipo" on public.pacientes for update
  using (auth.uid() = medico_id or (equipo_id is not null and public.es_miembro_de_equipo(equipo_id, auth.uid())));

drop policy if exists perfiles_insert_propio on public.perfiles;
create policy perfiles_insert_propio on public.perfiles for insert to authenticated with check (id = auth.uid());
drop policy if exists notif_insert_autenticados on public.notificaciones;
create policy notif_insert_autenticados on public.notificaciones for insert with check (auth.role() = 'authenticated');
drop policy if exists logbook_comp_crear on public.logbook_compartido;
create policy logbook_comp_crear on public.logbook_compartido for insert with check (de_user_id = auth.uid());

drop trigger if exists trg_paciente_restringir on public.pacientes;
drop trigger if exists trg_perfil_proteger_permisos on public.perfiles;
drop function if exists public.fn_exigir_equipo_propio() cascade;  -- quita también sus triggers
drop function if exists public.fn_paciente_restringir();
drop function if exists public.fn_perfil_proteger_permisos();

commit;
select 'Listo: reglas anteriores restauradas' as resultado;
