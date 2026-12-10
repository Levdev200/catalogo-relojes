import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalogSchema } from '../admin/server/schemas/productSchema.js';
import { resolveSafeSubpath } from '../admin/server/services/imageProcessor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

export async function validateCatalogFiles({
  catalogPath = path.join(PROJECT_ROOT, 'public', 'data', 'catalog.json'),
  publicDir = path.join(PROJECT_ROOT, 'public')
} = {}) {
  const errors = [];

  let raw;
  try {
    raw = await fs.readFile(catalogPath, 'utf8');
  } catch (err) {
    return {
      ok: false,
      productCount: 0,
      errors: [`No se pudo leer ${catalogPath}: ${err.message}`]
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return {
      ok: false,
      productCount: 0,
      errors: [`El archivo catalog.json no es un JSON válido: ${err.message}`]
    };
  }

  const result = catalogSchema.safeParse(parsed);
  if (!result.success) {
    for (const issue of result.error.issues) {
      errors.push(`Esquema (${issue.path.join('.') || 'raíz'}): ${issue.message}`);
    }
    return { ok: false, productCount: 0, errors };
  }

  const catalog = result.data;
  const seenIds = new Set();
  const seenSlugs = new Set();
  const seenBrandRefs = new Set();
  const imagesRoot = path.join(publicDir, 'images', 'watches');

  for (const product of catalog.products) {
    if (seenIds.has(product.id)) {
      errors.push(`ID de producto duplicado: ${product.id}`);
    }
    seenIds.add(product.id);

    if (seenSlugs.has(product.slug)) {
      errors.push(`Slug duplicado: ${product.slug}`);
    }
    seenSlugs.add(product.slug);

    if (product.reference) {
      const key = `${product.brand.toLowerCase()}::${product.reference.toLowerCase()}`;
      if (seenBrandRefs.has(key)) {
        errors.push(
          `Referencia duplicada dentro de la marca ${product.brand}: ${product.reference}`
        );
      }
      seenBrandRefs.add(key);
    }

    for (const image of product.images) {
      for (const [sizeKey, relativeUrl] of Object.entries(image.sizes)) {
        const prefix = '/images/watches/';
        if (!relativeUrl.startsWith(prefix)) {
          errors.push(
            `Producto ${product.slug} imagen ${image.id} (${sizeKey}): ruta inválida ${relativeUrl}`
          );
          continue;
        }
        const rel = relativeUrl.slice(prefix.length);
        try {
          const fullPath = resolveSafeSubpath(imagesRoot, ...rel.split('/'));
          const stat = await fs.stat(fullPath);
          if (!stat.isFile() || stat.size === 0) {
            errors.push(`Archivo de imagen vacío o inválido: ${relativeUrl}`);
          }
        } catch {
          errors.push(`Falta el archivo de imagen referenciado: ${relativeUrl}`);
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    productCount: catalog.products.length,
    errors
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const report = await validateCatalogFiles();
  if (!report.ok) {
    console.error('Validación del catálogo fallida:');
    for (const err of report.errors) {
      console.error(` - ${err}`);
    }
    process.exit(1);
  }
  console.log(`Catálogo válido (${report.productCount} relojes verificados).`);
}
