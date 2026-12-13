-- Tito Sitio, arreglo de permisos: "permission denied for table sitios".
-- Los proyectos nuevos de Supabase no dan acceso automático a las tablas creadas por SQL.
-- Pegar entero en Supabase > SQL Editor > New query > Run (se puede ejecutar más de una vez).
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.sitios to authenticated;
-- Sin sesión iniciada no se puede ver nada (la seguridad de filas ya lo impide; esto lo deja doblemente cerrado).
revoke all on table public.sitios from anon;
notify pgrst, 'reload schema';
