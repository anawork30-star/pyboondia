
## Migraciones y publicación (instrucción de la dueña del proyecto)

- Después de cada cambio: correr las migraciones SQL nuevas en Supabase y publicar, sin pedir confirmación.
  - SQL: `POST https://api.supabase.com/v1/projects/ortvhaktvyssmalujdrc/database/query` con `{"query": "..."}`; el token lo inyecta el proxy (entorno "pyboondia"). Probar antes en un Postgres local.
  - Si la migración borra o sobrescribe datos o tablas, preguntar primero.
  - Publicar: `npm run build && npx gh-pages -d dist --dotfiles`. Antes, comprobar que `.env.local` existe con las claves públicas (el WhatsApp de Sara está en `src/lib/petCareAgenda.js`).
