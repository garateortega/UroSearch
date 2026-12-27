-- ════════════════════════════════════════════════════════════════════
-- entrar-con-rut-cerrar.sql — Cierra la función antigua (paso 2 de 2)
--
-- NO CORRER hasta que urosearch.com esté actualizado: su versión anterior
-- dejaría de aceptar el RUT (el correo seguiría funcionando).
-- Para volver atrás:
--   grant execute on function public.email_por_rut(text) to anon, authenticated;
-- ════════════════════════════════════════════════════════════════════
do $$
begin
  if to_regprocedure('public.entrar_con_rut(text,text)') is null then
    raise exception 'Primero corre entrar-con-rut.sql. No se cambió nada.';
  end if;
end $$;
revoke execute on function public.email_por_rut(text) from public, anon, authenticated;
select 'Listo: ya no se puede obtener un correo a partir de un RUT' as resultado;
