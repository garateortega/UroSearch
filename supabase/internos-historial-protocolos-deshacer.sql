-- Deshace internos-historial-protocolos.sql.
-- Detiene el historial, pero NO borra lo ya anotado ni la especialidad de los
-- protocolos. Después vuelve a correr varias-especialidades.sql, que repone
-- las dos funciones de especialidades como estaban.
begin;
drop trigger if exists trg_historial on public.pacientes;
do $$
declare t text;
begin
  foreach t in array array['evoluciones','examenes','paciente_imagenes','pendientes'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists trg_historial on public.%I', t);
    end if;
  end loop;
end $$;
drop function if exists public.fn_historial_paciente();
drop policy if exists interno_no_elimina_pacientes on public.pacientes;
drop policy if exists protocolos_clasificar on public.protocolos;
commit;
select 'Listo: ahora corre varias-especialidades.sql' as resultado;
