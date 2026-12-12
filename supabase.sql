-- Tito Sitio: pegar entero en Supabase > SQL Editor > New query > Run

create table if not exists public.sitios (
  id          text primary key,
  nombre      text not null,
  categoria   text not null default 'otro',
  estado      text not null default 'porvisitar',
  descripcion text default '',
  lat         double precision,
  lng         double precision,
  trazado     jsonb,
  fotos       jsonb not null default '[]'::jsonb,
  autor       text default '',
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  visitado    timestamptz
);

-- Solo quien ha entrado con su correo y contraseña puede ver o tocar los sitios
alter table public.sitios enable row level security;
drop policy if exists "solo la cuadrilla" on public.sitios;
create policy "solo la cuadrilla" on public.sitios
  for all to authenticated using (true) with check (true);

-- Almacén privado para las fotos
insert into storage.buckets (id, name, public)
values ('fotos', 'fotos', false)
on conflict (id) do update set public = false;

drop policy if exists "fotos ver" on storage.objects;
drop policy if exists "fotos subir" on storage.objects;
drop policy if exists "fotos borrar" on storage.objects;
create policy "fotos ver"    on storage.objects for select to authenticated using (bucket_id = 'fotos');
create policy "fotos subir"  on storage.objects for insert to authenticated with check (bucket_id = 'fotos');
create policy "fotos borrar" on storage.objects for delete to authenticated using (bucket_id = 'fotos');
