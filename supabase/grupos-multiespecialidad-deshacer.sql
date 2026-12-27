-- Deshace grupos-multiespecialidad.sql: todos los miembros vuelven a poder
-- modificar a los pacientes de su equipo. No borra notas ni datos: las dos
-- columnas nuevas quedan, sin efecto.
begin;
drop policy if exists multi_pacientes_editar on public.pacientes;
drop policy if exists multi_evoluciones_crear on public.evoluciones;
drop policy if exists multi_examenes_crear on public.examenes;
drop policy if exists multi_imagenes_crear on public.paciente_imagenes;
drop policy if exists multi_archivos_crear on storage.objects;
drop policy if exists multi_archivos_borrar on storage.objects;
drop trigger if exists trg_paciente_especialidad on public.pacientes;
drop trigger if exists trg_equipo_multiespecialidad on public.equipos;
update public.equipos set multiespecialidad = false where multiespecialidad;
commit;
select 'Listo: grupos multiespecialidad desactivados' as resultado;
