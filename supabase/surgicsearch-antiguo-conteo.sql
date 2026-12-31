-- ============================================================
-- ¿HAY DATOS REALES EN EL SURGICSEARCH ANTIGUO?
-- Correr en el proyecto de Supabase del SurgicSearch ANTIGUO (el que empieza con
-- ytkzvazn), NO en el de UroSearch. Solo cuenta: no cambia ni borra nada, y no
-- muestra nombres ni datos de pacientes.
--
-- Sirve para decidir si se puede pasar surgicsearch.com a la versión nueva, que usa
-- la base de UroSearch y Camvebra: lo guardado en la antigua no aparecerá ahí.
-- ============================================================
select que, cantidad from (
  select 1 as orden, 'Cuentas creadas' as que, count(*) as cantidad from auth.users
  union all
  select 2, 'Cuentas que entraron en los últimos 30 días', count(*)
    from auth.users where last_sign_in_at > now() - interval '30 days'
  union all
  select 3, 'Tabla ' || t.tablename,
         (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from public.%I', t.tablename), false, true, '')))[1]::text::bigint
    from pg_tables t where t.schemaname = 'public'
) r
where orden < 3 or cantidad > 0
order by orden, cantidad desc, que;
