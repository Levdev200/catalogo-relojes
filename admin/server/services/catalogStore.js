import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  buildBaseSlug,
  catalogSchema,
  ensureUniqueSlug,
  imageManifestSchema,
  productInputSchema
} from '../schemas/productSchema.js';
import { createBackup } from './backupService.js';
import {
  assertUuid,
  deleteImageVariants,
  deleteProductImageDir,
  processAndSaveImage
} from './imageProcessor.js';

function normalizeBrandRefKey(brand, reference) {
  if (!reference) return null;
  const b = String(brand || '').trim().toLowerCase();
  const r = String(reference || '').trim().toLowerCase();
  return `${b}::${r}`;
}

export class CatalogStore {
  constructor({ catalogPath, imagesRootDir, backupsDir }) {
    this.catalogPath = catalogPath;
    this.imagesRootDir = imagesRootDir;
    this.backupsDir = backupsDir;
    this.writeQueue = Promise.resolve();
  }

  withWriteLock(fn) {
    const run = this.writeQueue.then(() => fn());
    this.writeQueue = run.catch(() => {});
    return run;
  }

  async readCatalog() {
    try {
      const raw = await fs.readFile(this.catalogPath, 'utf8');
      const parsed = JSON.parse(raw);
      return catalogSchema.parse(parsed);
    } catch (err) {
      if (err && err.code === 'ENOENT') {
        return {
          schemaVersion: 1,
          updatedAt: new Date().toISOString(),
          products: []
        };
      }
      throw err;
    }
  }

  async writeCatalogAtomic(catalogData) {
    const validated = catalogSchema.parse(catalogData);
    const catalogDir = path.dirname(this.catalogPath);
    await fs.mkdir(catalogDir, { recursive: true });
    const tempPath = path.join(catalogDir, `.catalog.${crypto.randomUUID()}.tmp`);
    const payload = `${JSON.stringify(validated, null, 2)}\n`;

    let handle;
    try {
      handle = await fs.open(tempPath, 'w');
      await handle.writeFile(payload, 'utf8');
      await handle.sync();
      await handle.close();
      handle = null;
      await fs.rename(tempPath, this.catalogPath);
    } catch (err) {
      if (handle) {
        await handle.close().catch(() => {});
      }
      await fs.unlink(tempPath).catch(() => {});
      throw err;
    }

    return validated;
  }

  assertUniqueReference(products, brand, reference, ignoreProductId = null) {
    const targetKey = normalizeBrandRefKey(brand, reference);
    if (!targetKey) return;

    const duplicate = products.find(
      (p) =>
        p.id !== ignoreProductId &&
        normalizeBrandRefKey(p.brand, p.reference) === targetKey
    );

    if (duplicate) {
      const err = new Error(
        `Ya existe un reloj de la marca ${brand} con la referencia ${reference}.`
      );
      err.statusCode = 409;
      throw err;
    }
  }

  validateInputAndManifest(rawProduct, rawManifest, uploadedFiles) {
    const productResult = productInputSchema.safeParse(rawProduct);
    if (!productResult.success) {
      const firstIssue = productResult.error.issues[0];
      const err = new Error(firstIssue?.message || 'Datos del producto inválidos.');
      err.statusCode = 400;
      err.details = productResult.error.issues;
      throw err;
    }

    const manifestResult = imageManifestSchema.safeParse(rawManifest);
    if (!manifestResult.success) {
      const firstIssue = manifestResult.error.issues[0];
      const err = new Error(firstIssue?.message || 'Manifiesto de imágenes inválido.');
      err.statusCode = 400;
      err.details = manifestResult.error.issues;
      throw err;
    }

    const files = Array.isArray(uploadedFiles) ? uploadedFiles : [];
    for (const item of manifestResult.data) {
      if (item.type === 'new') {
        if (item.uploadIndex < 0 || item.uploadIndex >= files.length) {
          const err = new Error(
            'El manifiesto hace referencia a un archivo de imagen que no fue recibido.'
          );
          err.statusCode = 400;
          throw err;
        }
      }
    }

    return {
      productData: productResult.data,
      manifest: manifestResult.data,
      files
    };
  }

  async createProduct({ rawProduct, rawManifest, uploadedFiles }) {
    return this.withWriteLock(async () => {
      const { productData, manifest, files } = this.validateInputAndManifest(
        rawProduct,
        rawManifest,
        uploadedFiles
      );

      for (const item of manifest) {
        if (item.type !== 'new') {
          const err = new Error(
            'No puedes referenciar imágenes existentes al crear un reloj nuevo.'
          );
          err.statusCode = 400;
          throw err;
        }
      }

      const catalog = await this.readCatalog();
      this.assertUniqueReference(catalog.products, productData.brand, productData.reference);

      const productId = crypto.randomUUID();
      const baseSlug = buildBaseSlug(productData);
      const slug = ensureUniqueSlug(baseSlug, catalog.products);
      const now = new Date().toISOString();

      const processedImages = [];
      try {
        for (const item of manifest) {
          const file = files[item.uploadIndex];
          const defaultAlt = `Fotografía de ${productData.brand} ${productData.model}`;
          const savedImage = await processAndSaveImage({
            buffer: file.buffer,
            productId,
            imagesRootDir: this.imagesRootDir,
            alt: item.alt || defaultAlt
          });
          processedImages.push(savedImage);
        }

        const newProduct = {
          id: productId,
          slug,
          brand: productData.brand,
          model: productData.model,
          ...(productData.reference ? { reference: productData.reference } : {}),
          price: productData.price,
          availability: productData.availability,
          ...(productData.description ? { description: productData.description } : {}),
          ...(productData.specifications ? { specifications: productData.specifications } : {}),
          images: processedImages,
          createdAt: now,
          updatedAt: now
        };

        const nextCatalog = {
          schemaVersion: 1,
          updatedAt: now,
          products: [...catalog.products, newProduct]
        };

        await this.writeCatalogAtomic(nextCatalog);
        return newProduct;
      } catch (err) {
        await deleteProductImageDir(this.imagesRootDir, productId).catch(() => {});
        throw err;
      }
    });
  }

  async updateProduct({ productId, rawProduct, rawManifest, uploadedFiles }) {
    assertUuid(productId, 'identificador de producto');

    return this.withWriteLock(async () => {
      const { productData, manifest, files } = this.validateInputAndManifest(
        rawProduct,
        rawManifest,
        uploadedFiles
      );

      const catalog = await this.readCatalog();
      const existingIndex = catalog.products.findIndex((p) => p.id === productId);
      if (existingIndex === -1) {
        const err = new Error('El reloj solicitado no existe.');
        err.statusCode = 404;
        throw err;
      }

      const existingProduct = catalog.products[existingIndex];
      this.assertUniqueReference(
        catalog.products,
        productData.brand,
        productData.reference,
        productId
      );

      const existingImagesById = new Map(
        existingProduct.images.map((img) => [img.id, img])
      );

      for (const item of manifest) {
        if (item.type === 'existing' && !existingImagesById.has(item.imageId)) {
          const err = new Error(
            'El manifiesto incluye una imagen existente que no pertenece a este reloj.'
          );
          err.statusCode = 400;
          throw err;
        }
      }

      const keptExistingIds = new Set(
        manifest.filter((item) => item.type === 'existing').map((item) => item.imageId)
      );
      const removedImageIds = existingProduct.images
        .map((img) => img.id)
        .filter((id) => !keptExistingIds.has(id));

      if (removedImageIds.length > 0) {
        await createBackup({
          catalogPath: this.catalogPath,
          imagesRootDir: this.imagesRootDir,
          backupsDir: this.backupsDir,
          reason: `before-image-removal-${productId}`
        });
      }

      const newlyCreatedImageIds = [];
      const nextImages = [];

      try {
        for (const item of manifest) {
          if (item.type === 'existing') {
            const currentImg = existingImagesById.get(item.imageId);
            nextImages.push({
              ...currentImg,
              alt:
                item.alt !== undefined
                  ? String(item.alt).trim()
                  : currentImg.alt
            });
          } else {
            const file = files[item.uploadIndex];
            const defaultAlt = `Fotografía de ${productData.brand} ${productData.model}`;
            const savedImage = await processAndSaveImage({
              buffer: file.buffer,
              productId,
              imagesRootDir: this.imagesRootDir,
              alt: item.alt || defaultAlt
            });
            newlyCreatedImageIds.push(savedImage.id);
            nextImages.push(savedImage);
          }
        }

        const identityChanged =
          existingProduct.brand !== productData.brand ||
          existingProduct.model !== productData.model ||
          (existingProduct.reference || undefined) !== (productData.reference || undefined);

        const nextSlug = identityChanged
          ? ensureUniqueSlug(buildBaseSlug(productData), catalog.products, productId)
          : existingProduct.slug;

        const now = new Date().toISOString();
        const updatedProduct = {
          id: existingProduct.id,
          slug: nextSlug,
          brand: productData.brand,
          model: productData.model,
          ...(productData.reference ? { reference: productData.reference } : {}),
          price: productData.price,
          availability: productData.availability,
          ...(productData.description ? { description: productData.description } : {}),
          ...(productData.specifications ? { specifications: productData.specifications } : {}),
          images: nextImages,
          createdAt: existingProduct.createdAt,
          updatedAt: now
        };

        const nextProducts = [...catalog.products];
        nextProducts[existingIndex] = updatedProduct;

        await this.writeCatalogAtomic({
          schemaVersion: 1,
          updatedAt: now,
          products: nextProducts
        });

        // Only delete removed old images AFTER the new catalog JSON is atomically persisted
        for (const removedId of removedImageIds) {
          await deleteImageVariants(this.imagesRootDir, productId, removedId).catch(() => {});
        }

        return updatedProduct;
      } catch (err) {
        for (const createdId of newlyCreatedImageIds) {
          await deleteImageVariants(this.imagesRootDir, productId, createdId).catch(() => {});
        }
        throw err;
      }
    });
  }

  async deleteProduct(productId) {
    assertUuid(productId, 'identificador de producto');

    return this.withWriteLock(async () => {
      const catalog = await this.readCatalog();
      const target = catalog.products.find((p) => p.id === productId);
      if (!target) {
        const err = new Error('El reloj solicitado no existe.');
        err.statusCode = 404;
        throw err;
      }

      await createBackup({
        catalogPath: this.catalogPath,
        imagesRootDir: this.imagesRootDir,
        backupsDir: this.backupsDir,
        reason: `before-delete-${productId}`
      });

      const now = new Date().toISOString();
      const nextProducts = catalog.products.filter((p) => p.id !== productId);

      await this.writeCatalogAtomic({
        schemaVersion: 1,
        updatedAt: now,
        products: nextProducts
      });

      // Only delete product images directory AFTER atomic JSON write succeeded
      await deleteProductImageDir(this.imagesRootDir, productId);

      return target;
    });
  }
}
