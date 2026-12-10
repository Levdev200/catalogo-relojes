# Guía de despliegue (GitHub + Cloudflare Pages)

## 1. Preparar el repositorio en GitHub

1. Verifica que `src/config/site.js` tenga configurado tu número real de WhatsApp en formato `57XXXXXXXXXX`.
2. Ejecuta localmente las comprobaciones previas:
   ```bash
   npm run validate
   npm test
   npm run build
   ```
3. Confirma que `dist/` no contenga carpetas administrativas (`admin/`, `backups/`, `tests/`).
4. Inicializa Git (si aún no lo has hecho) y sube los cambios a un repositorio de GitHub en la rama `main`:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Versión inicial del catálogo de relojes"
   git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
   git push -u origin main
   ```

## 2. Conectar GitHub con Cloudflare Pages

1. Inicia sesión en el panel de Cloudflare y ve a **Workers & Pages** > **Create** > **Pages** > **Connect to Git**.
2. Autoriza la cuenta de GitHub y selecciona el repositorio del proyecto.
3. Configura los parámetros de compilación:

| Parámetro | Valor |
|---|---|
| Production branch | `main` |
| Framework preset | `Vite` |
| Build command | `npm run build` |
| Build output directory | `dist` |

4. Haz clic en **Save and Deploy**. Cloudflare asignará un subdominio gratuito `*.pages.dev` con HTTPS activo.
5. Consulta la documentación vigente de Cloudflare Pages si deseas confirmar límites actuales del plan gratuito o añadir posteriormente un dominio personalizado.

## 3. Cómo publicar actualizaciones del catálogo

Cada vez que agregues, edites o elimines relojes desde el panel administrativo local:

1. Revisa el catálogo localmente (`npm run dev` y `npm run validate`).
2. Sube los cambios en `public/data/catalog.json` y `public/images/watches/` a GitHub:
   ```bash
   git add public/data/catalog.json public/images/watches
   git commit -m "Actualización del catálogo de relojes"
   git push
   ```
3. Cloudflare Pages detectará el push en `main` y desplegará la nueva versión automáticamente en pocos segundos.

## 4. Caché y rutas SPA

- El archivo `public/_headers` se copia a `dist/_headers` para configurar la caché en Cloudflare Pages:
  - `/index.html` y `/data/catalog.json` se revalidan para evitar que los visitantes vean inventario desactualizado tras un despliegue.
  - `/images/watches/*` y `/assets/*` utilizan caché prolongada (`immutable`) porque sus nombres incluyen identificadores únicos o hashes.
- No existe un archivo `public/404.html`, de modo que Cloudflare Pages sirve `index.html` automáticamente para rutas SPA directas como `/reloj/<slug>`.

## 5. Verificación posterior al despliegue

1. Abre la URL `https://<tu-proyecto>.pages.dev` con HTTPS.
2. Comprueba que las tarjetas y fotografías carguen correctamente.
3. Abre un reloj individual (`/reloj/<slug>`) y **recarga la página (F5)**: debe cargarse la ficha del reloj sin error 404 del servidor.
4. Verifica que una ruta inexistente (por ejemplo `/ruta-invalida`) muestre la pantalla de página no encontrada de la SPA.
5. Prueba el botón de WhatsApp y verifica que abra `wa.me` con el mensaje esperado.

## 6. Revisar un despliegue fallido

Si un despliegue falla en Cloudflare Pages:

1. Abre el registro de compilación (**Build log**) en el panel de Cloudflare Pages para revisar el error exacto.
2. Verifica que `npm run build` y `npm run validate` pasen sin errores en tu computador.
3. Confirma que `package-lock.json` esté actualizado y subido al repositorio, y que la versión de Node.js en Cloudflare Pages sea 20 o superior (puedes fijar la variable de entorno `NODE_VERSION=20` en Pages si fuera necesario).
