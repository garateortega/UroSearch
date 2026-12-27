-- ════════════════════════════════════════════════════════════════════
-- logbook-especialidad.sql — Separa el logbook por especialidad
--
-- Agrega una columna para saber a qué especialidad pertenece cada registro.
-- No modifica los registros que ya existen: los que no la tengan cuentan en
-- la especialidad principal de su dueño. No cambia quién puede verlos.
-- Se puede correr más de una vez y no depende de los otros SQL.
-- Para volver atrás no hace falta otro archivo: la columna sola no tiene efecto.
-- ════════════════════════════════════════════════════════════════════
alter table public.logbook_cirugias add column if not exists especialidad text;

select 'Listo: logbook separado por especialidad' as resultado;
