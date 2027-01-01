-- ════════════════════════════════════════════════════════════════════
-- turno-urgencia-deshacer.sql — Quita el turno de urgencia
--
-- OJO: borra los pacientes del turno y las entregas guardadas. No toca la tabla
-- quirúrgica ni los pacientes de la sección Pacientes.
-- ════════════════════════════════════════════════════════════════════
begin;
drop function if exists public.turno_recibir(uuid);
drop table if exists public.turno_entregas;
drop table if exists public.turno_pacientes;
drop function if exists public.fn_turno_entrega();
drop function if exists public.fn_turno_paciente();
commit;
notify pgrst, 'reload schema';
select 'Listo: turno de urgencia eliminado' as resultado;
