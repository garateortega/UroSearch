-- ════════════════════════════════════════════════════════════════════
-- entrar-con-rut.sql — Entrar con RUT sin revelar el correo (paso 1 de 2)
--
-- Antes, email_por_rut entregaba el correo de cualquier RUT sin sesión.
-- Esta función pide también la contraseña y solo responde si es correcta.
-- Tras 10 intentos fallidos con un RUT, lo pausa 15 minutos; en ese rato la
-- persona igual puede entrar con su correo.
--
-- No quita la función antigua, porque urosearch.com todavía la usa. Eso lo
-- hace entrar-con-rut-cerrar.sql, cuando todas las apps estén actualizadas.
-- Se puede correr más de una vez. Si algo falla, no queda nada a medias.
-- Para volver atrás: drop function public.entrar_con_rut(text, text);
-- ════════════════════════════════════════════════════════════════════

begin;

create extension if not exists pgcrypto with schema extensions;

-- Intentos recientes. Nadie la lee desde la app: solo la función.
create table if not exists public.rut_intentos (
  rut text primary key,
  intentos int not null default 1,
  desde timestamptz not null default now()
);
alter table public.rut_intentos enable row level security;
revoke all on public.rut_intentos from public, anon, authenticated;

create or replace function public.entrar_con_rut(p_rut text, p_clave text)
returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare
  v_rut text := upper(regexp_replace(coalesce(p_rut, ''), '[^0-9kK]', '', 'g'));
  v_intentos int;
  v_correo text;
  v_no constant jsonb := '{"ok": false, "motivo": "incorrecto"}';
begin
  if v_rut !~ '^[0-9]{6,9}[0-9K]$' or coalesce(p_clave, '') = '' then return v_no; end if;

  -- El intento se cuenta antes de comprobar, también si el RUT no existe: así
  -- la respuesta no delata qué RUT tienen cuenta.
  delete from public.rut_intentos where desde < now() - interval '15 minutes';
  insert into public.rut_intentos as i (rut) values (v_rut)
    on conflict (rut) do update set intentos = i.intentos + 1
    returning intentos into v_intentos;
  if v_intentos > 10 then return '{"ok": false, "motivo": "espera"}'; end if;

  select u.email into v_correo
    from public.perfiles p join auth.users u on u.id = p.id
   where upper(regexp_replace(coalesce(p.rut, ''), '[^0-9kK]', '', 'g')) = v_rut
     and u.encrypted_password like '$2%'
     and extensions.crypt(p_clave, u.encrypted_password) = u.encrypted_password
   limit 1;

  if v_correo is null then
    -- Sin cuenta, demora parecido a una contraseña equivocada.
    if not exists (select 1 from public.perfiles p where upper(regexp_replace(coalesce(p.rut, ''), '[^0-9kK]', '', 'g')) = v_rut) then
      perform extensions.crypt(p_clave, extensions.gen_salt('bf', 10));
    end if;
    return v_no;
  end if;

  delete from public.rut_intentos where rut = v_rut;
  return jsonb_build_object('ok', true, 'correo', v_correo);
end;
$$;
revoke execute on function public.entrar_con_rut(text, text) from public;
grant  execute on function public.entrar_con_rut(text, text) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
select 'Listo: entrar con RUT ya no revela el correo en las apps actualizadas' as resultado;
