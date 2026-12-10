# Catálogo personal de relojes

Sitio web estático en español (Colombia / COP) para mostrar un catálogo personal de relojes con búsqueda, filtros combinables, ficha individual por reloj, galería de fotografías y contacto directo por WhatsApp. Incluye un panel administrativo local para gestionar productos e imágenes sin base de datos ni backend público.

## Requisitos previos

- **Node.js**: versión 20 LTS o superior (probado en Node.js v24.20.0).
- **npm**: versión 10 o superior (probado en npm 11.15.0).
- **Git**: requerido para el control de versiones y despliegue mediante GitHub y Cloudflare Pages.

## Instalación

```bash
npm install
```

## Comandos principales

```bash
# Instalar dependencias
npm install

# Ejecutar el catálogo público localmente (http://127.0.0.1:5173)
npm run dev

# Ejecutar panel + API administrativa local (UI: 127.0.0.1:5174, API: 127.0.0.1:3001)
npm run admin

# Validar datos del catálogo y archivos de fotografías
npm run validate

# Crear una copia de seguridad local en backups/
npm run backup

# Restaurar una copia de seguridad
npm run restore -- --latest

# Ejecutar pruebas unitarias y de integración
npm test

# Compilar el catálogo público para producción en dist/
npm run build

# Previsualizar la compilación pública (http://127.0.0.1:4173)
npm run preview
```

También están disponibles `npm run admin:ui`, `npm run admin:api` y `npm run test:watch`.

## Configuración obligatoria antes de publicar

### Número de WhatsApp

Edita el archivo `src/config/site.js` y reemplaza el valor de `whatsappNumber` por el número del propietario en formato internacional `wa.me` (solo dígitos con indicativo de país, sin `+`, espacios ni guiones; en Colombia inicia con `57`, por ejemplo `573001234567`):

```js
export const siteConfig = {
  currency: 'COP',
  locale: 'es-CO',
  whatsappNumber: 'CONFIGURAR_NUMERO_WHATSAPP',
  siteTitle: 'Catálogo de relojes',
  siteHeaderTitle: 'CATÁLOGO',
  siteHeaderSubtitle: 'Relojes seleccionados',
  canonicalBaseUrl: ''
};
```

Mientras `whatsappNumber` conserve el marcador pendiente, el botón de WhatsApp permanecerá deshabilitado mostrando un aviso claro.

## Ubicación de datos y fotografías

- **Datos del catálogo:** `public/data/catalog.json`
- **Fotografías optimizadas (WebP en 480, 960 y 1440 px):** `public/images/watches/<product-id>/`
- **Copias de seguridad locales (excluidas de Git):** `backups/`

## Documentación adicional

- [Arquitectura técnica](docs/architecture.md)
- [Guía de administración y respaldos](docs/administration.md)
- [Guía de despliegue en Cloudflare Pages](docs/deployment.md)
- [Checklist de aceptación](docs/checklist.md)
