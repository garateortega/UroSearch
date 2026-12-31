-- ============================================================
-- AVISOS DOBLES: de qué sitio es cada suscripción a notificaciones
-- Correr una vez en Supabase → SQL Editor. No borra nada y se puede repetir.
--
-- Agrega la columna `sitio` a push_subscriptions. Las filas actuales, y las que cree
-- la versión publicada de urosearch.com (que todavía no manda el dato), quedan como
-- 'urosearch'. Las de Camvebra se corrigen solas al abrir la app.
-- La función enviar-push no cambia.
-- Para deshacer: alter table public.push_subscriptions drop column sitio;
-- ============================================================
alter table public.push_subscriptions
  add column if not exists sitio text not null default 'urosearch';

-- La app pregunta «¿en qué otros sitios tengo avisos?» por persona.
create index if not exists push_subscriptions_user_sitio on public.push_subscriptions (user_id, sitio);

notify pgrst, 'reload schema';

-- Comprobación: cuántas suscripciones hay por sitio.
select sitio, count(*) as suscripciones, count(distinct user_id) as personas
from public.push_subscriptions group by sitio order by sitio;
