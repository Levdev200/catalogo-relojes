import { Router } from 'express';
import {
  parseMultipartPayload,
  uploadImagesMiddleware
} from '../middleware/validateRequest.js';

export function createProductsRouter({ store }) {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      const catalog = await store.readCatalog();
      res.json(catalog);
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/',
    uploadImagesMiddleware.array('images', 20),
    parseMultipartPayload,
    async (req, res, next) => {
      try {
        const created = await store.createProduct({
          rawProduct: req.parsedProduct,
          rawManifest: req.parsedImageManifest,
          uploadedFiles: req.files
        });
        res.status(201).json({ product: created });
      } catch (err) {
        next(err);
      }
    }
  );

  router.put(
    '/:id',
    uploadImagesMiddleware.array('images', 20),
    parseMultipartPayload,
    async (req, res, next) => {
      try {
        const updated = await store.updateProduct({
          productId: req.params.id,
          rawProduct: req.parsedProduct,
          rawManifest: req.parsedImageManifest,
          uploadedFiles: req.files
        });
        res.json({ product: updated });
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete('/:id', async (req, res, next) => {
    try {
      const deleted = await store.deleteProduct(req.params.id);
      res.json({ deleted });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
