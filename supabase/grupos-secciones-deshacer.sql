-- Deshace grupos-secciones.sql: los miembros vuelven a poder modificar las
-- cirugías, ingresos y demás de su equipo. Las fichas de pacientes siguen
-- protegidas. No borra datos: la columna especialidades queda, sin efecto.
begin;
do $$
declare t text;
begin
  foreach t in array array['cirugias','ingresos','interconsultas','comites','seguimiento_pacientes','seguimiento_protocolos','cateteres'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists trg_multi_a_proteger on public.%I', t);
      execute format('drop trigger if exists trg_multi_b_asignar on public.%I', t);
    end if;
  end loop;
end $$;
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
drop function if exists public.fn_multi_proteger();
drop function if exists public.fn_multi_asignar();
drop function if exists public.fn_multi_rellenar(uuid);
drop function if exists public.fn_multi_tablas();
drop function if exists public.fn_soy_anestesia();
drop function if exists public.fn_equipo_es_multi(uuid);
commit;
select 'Listo: secciones de los grupos como antes' as resultado;
