import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { UUID_REGEX } from '../schemas/productSchema.js';

const ALLOWED_SHARP_FORMATS = new Set(['jpeg', 'png', 'webp']);

const IMAGE_VARIANTS = [
  { key: 'card', width: 480 },
  { key: 'medium', width: 960 },
  { key: 'large', width: 1440 }
];

export function resolveSafeSubpath(rootDir, ...segments) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(resolvedRoot, ...segments);
  if (
    resolvedTarget !== resolvedRoot &&
    !resolvedTarget.startsWith(`${resolvedRoot}${path.sep}`)
  ) {
    const err = new Error('Ruta de archivo fuera del directorio permitido.');
    err.statusCode = 400;
    throw err;
  }
  return resolvedTarget;
}

export function assertUuid(value, label = 'identificador') {
  if (!UUID_REGEX.test(String(value || ''))) {
    const err = new Error(`El ${label} no es un UUID válido.`);
    err.statusCode = 400;
    throw err;
  }
}

export async function processAndSaveImage({
  buffer,
  productId,
  imagesRootDir,
  alt = ''
}) {
  assertUuid(productId, 'identificador de producto');

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    const err = new Error('El archivo de imagen está vacío o es inválido.');
    err.statusCode = 400;
    throw err;
  }

  let metadata;
  try {
    metadata = await sharp(buffer, { failOn: 'error' }).metadata();
  } catch {
    const err = new Error('El archivo no es una imagen válida o está dañado.');
    err.statusCode = 400;
    throw err;
  }

  if (
    !metadata ||
    !ALLOWED_SHARP_FORMATS.has(metadata.format) ||
    !metadata.width ||
    !metadata.height
  ) {
    const err = new Error(
      'Formato de imagen no soportado. Utiliza archivos JPG, PNG o WebP válidos.'
    );
    err.statusCode = 400;
    throw err;
  }

  const imageId = crypto.randomUUID();
  const productDir = resolveSafeSubpath(imagesRootDir, productId);
  await fs.mkdir(productDir, { recursive: true });

  const writtenFiles = [];
  const sizes = {};

  try {
    for (const variant of IMAGE_VARIANTS) {
      const filename = `${imageId}-${variant.width}.webp`;
      const outputPath = resolveSafeSubpath(productDir, filename);
      await sharp(buffer, { failOn: 'error' })
        .rotate()
        .resize({
          width: variant.width,
          withoutEnlargement: true
        })
        .webp({ quality: 82 })
        .toFile(outputPath);

      writtenFiles.push(outputPath);
      sizes[variant.key] = `/images/watches/${productId}/${filename}`;
    }
  } catch {
    await Promise.all(
      writtenFiles.map((filePath) => fs.unlink(filePath).catch(() => {}))
    );
    const err = new Error('No se pudo procesar la imagen. Verifica que el archivo no esté corrupto.');
    err.statusCode = 400;
    throw err;
  }

  return {
    id: imageId,
    alt: String(alt || '').trim(),
    sizes
  };
}

export async function deleteImageVariants(imagesRootDir, productId, imageId) {
  assertUuid(productId, 'identificador de producto');
  assertUuid(imageId, 'identificador de imagen');
  const productDir = resolveSafeSubpath(imagesRootDir, productId);

  for (const variant of IMAGE_VARIANTS) {
    const filePath = resolveSafeSubpath(productDir, `${imageId}-${variant.width}.webp`);
    await fs.unlink(filePath).catch((err) => {
      if (err && err.code !== 'ENOENT') throw err;
    });
  }
}

export async function deleteProductImageDir(imagesRootDir, productId) {
  assertUuid(productId, 'identificador de producto');
  const productDir = resolveSafeSubpath(imagesRootDir, productId);
  await fs.rm(productDir, { recursive: true, force: true });
}
