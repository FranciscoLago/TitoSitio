# Tito Sitio

Web móvil para marcar sitios de las rutas en moto en un mapa compartido y privado.

## Archivos
- `index.html`, `app.js`, `styles.css`, `config.js`: la web.
- `vendor/leaflet/`: la librería del mapa (copiada para no depender de otros servidores).
- `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`: para instalarla en la pantalla de inicio.
- `supabase.sql`: crea la base de datos privada.
- `_fuente/`: configuración de Tailwind. Para regenerar `styles.css`:
  `npx tailwindcss@3.4.17 -c _fuente/tailwind.config.js -i _fuente/input.css -o styles.css --minify`
  (ajustar las rutas `content` del config a donde estén `index.html` y `app.js`).

## Activar el modo compartido (una vez)
1. Crear cuenta gratis en supabase.com y un proyecto nuevo (región: Europa).
2. SQL Editor > New query > pegar `supabase.sql` > Run.
3. Authentication > Sign In / Providers: desactivar "Allow new users to sign up" (así nadie más puede registrarse).
4. Authentication > Users > Add user > Create new user: uno para Francisco y otro para el tío, con "Auto Confirm User" marcado.
5. Project Settings > API: copiar "Project URL" y la clave "anon public" en `config.js`.

## Publicar
GitHub Pages (gratis, con https, necesario para el GPS): subir esta carpeta a un repositorio y activar Pages en Settings > Pages.
La clave "anon public" puede estar a la vista: sin usuario y contraseña no deja leer ni escribir nada.
