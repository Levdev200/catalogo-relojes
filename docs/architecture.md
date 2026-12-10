# Arquitectura del proyecto

## 1. Separación entre catálogo público y administrador local

El repositorio contiene dos aplicaciones independientes para garantizar que ninguna lógica administrativa ni ruta de escritura llegue al sitio publicado:

1. **Catálogo público (`src/`, `index.html`, `vite.config.js`):**
   - SPA construida con React, React Router y CSS3 tradicional.
   - Lee de forma estática `public/data/catalog.json` y las imágenes de `public/images/watches/`.
   - Es la única aplicación que se compila en `dist/` mediante `npm run build`.
   - Funciona sin que el panel administrativo ni la API local estén ejecutándose.

2. **Administrador local (`admin/`):**
   - **Interfaz (`admin/src/`):** aplicación React + Vite independiente ejecutada en `http://127.0.0.1:5174`.
   - **API local (`admin/server/`):** servidor Express ejecutado exclusivamente en `http://127.0.0.1:3001`.
   - Valida datos con Zod, procesa imágenes con Sharp, genera copias de seguridad y actualiza `catalog.json` de manera atómica.
   - Rechaza encabezados `Host` fuera de loopback y bloquea solicitudes de escritura desde orígenes distintos a `http://127.0.0.1:5174`.
   - No se incluye ni se referencia desde la compilación pública `dist/`.

## 2. Flujo de datos

```text
Propietario -> Panel Admin (127.0.0.1:5174) -> API Express (127.0.0.1:3001)
   -> Validación Zod + Procesamiento Sharp -> Escritura atómica en public/data/catalog.json
   -> Revisión local -> Git commit / push -> GitHub -> Cloudflare Pages (dist/) -> Visitantes
```

## 3. Estructura de carpetas

- `public/data/catalog.json`: fuente única de datos del catálogo.
- `public/images/watches/<product-id>/`: variantes WebP (`-480.webp`, `-960.webp`, `-1440.webp`) identificadas por UUID.
- `public/_headers`: política de caché para Cloudflare Pages.
- `src/`: código fuente de la SPA pública (`app/`, `components/`, `pages/`, `hooks/`, `services/`, `config/`, `utils/`, `styles/`).
- `admin/`: panel React (`admin/src/`) y API local (`admin/server/`).
- `scripts/`: utilidades CLI (`validate-catalog.js`, `backup-catalog.js`, `restore-catalog.js`).
- `tests/`: pruebas unitarias, pruebas de integración de la API y datos de prueba.
- `backups/`: copias de seguridad locales (ignoradas por Git y excluidas de `dist/`).

## 4. Modelo JSON

`public/data/catalog.json` mantiene `schemaVersion: 1`, `updatedAt` (fecha ISO) y el arreglo `products`. Cada producto almacena:

- Identidad estable por `id` (UUID) y URL amigable única `slug`.
- `brand`, `model`, `reference` opcional (única por marca), `price` entero en COP y `availability` (`available` u `out_of_stock`).
- `description` y `specifications` opcionales (sin campos vacíos).
- `images` ordenadas con UUID, texto `alt` y rutas `card` (480 px), `medium` (960 px) y `large` (1440 px).
- Fechas ISO `createdAt` y `updatedAt`.

## 5. Por qué no se utiliza base de datos

Para un catálogo personal administrado por una sola persona, guardar los datos en `catalog.json` y las imágenes WebP dentro del repositorio elimina costos de servidor, credenciales, latencia de consultas remotas y puntos de fallo en producción. El historial completo queda respaldado en Git y la entrega final se realiza desde la red estática de Cloudflare Pages.

## 6. Límites conocidos de la arquitectura estática

- Los cambios realizados en el administrador local no se reflejan en Internet hasta ejecutar `git commit` y `git push`.
- Al ser una SPA sin prerenderizado por producto, los enlaces compartidos a fichas individuales (`/reloj/:slug`) pueden mostrar los metadatos Open Graph generales del catálogo en plataformas que no ejecutan JavaScript.
- El volumen del catálogo está pensado para cientos de relojes; si en el futuro creciera a miles de productos con paginación en servidor o inventario en tiempo real, sería conveniente evolucionar hacia generación estática segmentada o un backend dedicado.
