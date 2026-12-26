-- ============================================================
-- Camvebra · anuncios por especialidad
-- Crea una tabla nueva. No toca `boletines` ni ninguna otra tabla, así que
-- urosearch.com sigue igual. Se puede correr más de una vez.
-- Cómo correrlo: Supabase → SQL Editor → New query → pegar todo → Run.
-- ============================================================
begin;

create table if not exists public.anuncios_camvebra (
  id             uuid primary key default gen_random_uuid(),
  titulo         text not null check (char_length(titulo) between 1 and 200),
  contenido      text not null check (char_length(contenido) between 1 and 5000),
  especialidades text[] check (especialidades is null or cardinality(especialidades) > 0),  -- null = todo Camvebra
  publicado      boolean not null default true,
  autor_id       uuid default auth.uid() references auth.users(id) on delete set null,
  fecha_creacion timestamptz not null default now()
);

alter table public.anuncios_camvebra enable row level security;
revoke all on public.anuncios_camvebra from anon;
grant select, insert, update, delete on public.anuncios_camvebra to authenticated;

-- Leer: cuentas aprobadas, solo lo publicado.
drop policy if exists "anuncios_camvebra_leer" on public.anuncios_camvebra;
create policy "anuncios_camvebra_leer" on public.anuncios_camvebra
  for select to authenticated
  using (publicado and exists (
    select 1 from public.perfiles p where p.id = auth.uid() and p.estado = 'aprobado'));

-- Crear, ocultar, eliminar y ver los ocultos: solo administradores aprobados.
drop policy if exists "anuncios_camvebra_admin" on public.anuncios_camvebra;
create policy "anuncios_camvebra_admin" on public.anuncios_camvebra
  for all to authenticated
  using (exists (
    select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'admin' and p.estado = 'aprobado'))
  with check (exists (
    select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'admin' and p.estado = 'aprobado'));

commit;
