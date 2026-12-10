import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { catalogSchema, UUID_REGEX } from '../schemas/productSchema.js';
import { resolveSafeSubpath } from './imageProcessor.js';

function formatBackupTimestamp(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, '-');
}

async function copyDirIfExists(srcDir, destDir) {
  try {
    const stat = await fs.stat(srcDir);
    if (!stat.isDirectory()) return;
  } catch (err) {
    if (err && err.code === 'ENOENT') return;
    throw err;
  }

  await fs.mkdir(destDir, { recursive: true });
  const entries = await fs.readdir(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      await copyDirIfExists(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

export async function createBackup({
  catalogPath,
  imagesRootDir,
  backupsDir,
  reason = 'manual'
}) {
  const rawCatalog = await fs.readFile(catalogPath, 'utf8');
  const parsed = JSON.parse(rawCatalog);
  const validated = catalogSchema.parse(parsed);

  const now = new Date();
  const shortSuffix = crypto.randomUUID().slice(0, 8);
  const backupName = `backup-${formatBackupTimestamp(now)}-${shortSuffix}`;
  const backupPath = resolveSafeSubpath(backupsDir, backupName);
  const backupImagesDir = path.join(backupPath, 'images', 'watches');

  await fs.mkdir(backupImagesDir, { recursive: true });
  await fs.writeFile(
    path.join(backupPath, 'catalog.json'),
    `${JSON.stringify(validated, null, 2)}\n`,
    'utf8'
  );

  for (const product of validated.products) {
    if (!UUID_REGEX.test(product.id)) continue;
    const srcProductImages = resolveSafeSubpath(imagesRootDir, product.id);
    const destProductImages = resolveSafeSubpath(backupImagesDir, product.id);
    await copyDirIfExists(srcProductImages, destProductImages);
  }

  const metadata = {
    createdAt: now.toISOString(),
    reason,
    schemaVersion: validated.schemaVersion,
    productCount: validated.products.length
  };

  await fs.writeFile(
    path.join(backupPath, 'metadata.json'),
    `${JSON.stringify(metadata, null, 2)}\n`,
    'utf8'
  );

  return {
    backupName,
    backupPath,
    createdAt: metadata.createdAt,
    reason,
    productCount: metadata.productCount
  };
}

export async function restoreBackup({
  backupPath,
  catalogPath,
  imagesRootDir,
  backupsDir,
  keepSafetyBackup = true
}) {
  const resolvedBackup = path.resolve(backupPath);
  const backupCatalogPath = path.join(resolvedBackup, 'catalog.json');
  const backupImagesDir = path.join(resolvedBackup, 'images', 'watches');

  const rawBackupCatalog = await fs.readFile(backupCatalogPath, 'utf8');
  const parsedBackupCatalog = JSON.parse(rawBackupCatalog);
  const validated = catalogSchema.parse(parsedBackupCatalog);

  for (const product of validated.products) {
    for (const image of product.images) {
      for (const variantUrl of Object.values(image.sizes)) {
        const prefix = '/images/watches/';
        if (!variantUrl.startsWith(prefix)) {
          throw new Error(`Ruta de imagen inválida en el respaldo: ${variantUrl}`);
        }
        const relPath = variantUrl.slice(prefix.length);
        const fileInBackup = resolveSafeSubpath(backupImagesDir, ...relPath.split('/'));
        await fs.access(fileInBackup);
      }
    }
  }

  let preRestoreBackup = null;
  if (keepSafetyBackup && backupsDir) {
    try {
      await fs.access(catalogPath);
      preRestoreBackup = await createBackup({
        catalogPath,
        imagesRootDir,
        backupsDir,
        reason: 'pre-restore'
      });
    } catch (err) {
      if (!err || err.code !== 'ENOENT') throw err;
    }
  }

  // Stage restored images into a temp folder inside imagesRootDir parent, then swap/copy cleanly
  await fs.mkdir(imagesRootDir, { recursive: true });
  const existingEntries = await fs.readdir(imagesRootDir, { withFileTypes: true });
  for (const entry of existingEntries) {
    if (entry.isDirectory() && UUID_REGEX.test(entry.name)) {
      await fs.rm(resolveSafeSubpath(imagesRootDir, entry.name), {
        recursive: true,
        force: true
      });
    }
  }

  for (const product of validated.products) {
    const srcProductImages = resolveSafeSubpath(backupImagesDir, product.id);
    const destProductImages = resolveSafeSubpath(imagesRootDir, product.id);
    await copyDirIfExists(srcProductImages, destProductImages);
  }

  // Atomic write of restored catalog.json
  const catalogDir = path.dirname(catalogPath);
  await fs.mkdir(catalogDir, { recursive: true });
  const tempPath = path.join(catalogDir, `.catalog.restore.${crypto.randomUUID()}.tmp`);
  const handle = await fs.open(tempPath, 'w');
  try {
    await handle.writeFile(`${JSON.stringify(validated, null, 2)}\n`, 'utf8');
    await handle.sync();
  } finally {
    await handle.close();
  }
  await fs.rename(tempPath, catalogPath);

  return {
    restoredProducts: validated.products.length,
    updatedAt: validated.updatedAt,
    preRestoreBackup
  };
}
