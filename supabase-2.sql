-- Tito Sitio, actualización 2: estrellas, estado del asfalto y comentarios.
-- Pegar entero en Supabase > SQL Editor > New query > Run (se puede ejecutar más de una vez).
alter table public.sitios
  add column if not exists valoracion  smallint check (valoracion between 1 and 5),
  add column if not exists asfalto     text,
  add column if not exists comentarios jsonb not null default '[]'::jsonb;
notify pgrst, 'reload schema';
