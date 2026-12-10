import multer from 'multer';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_FILE_SIZE_BYTES
} from '../schemas/productSchema.js';

export const uploadImagesMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_FILE_SIZE_BYTES,
    files: 20,
    fields: 10,
    fieldSize: 1024 * 1024 // 1 MiB for JSON fields
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      const err = new Error(
        `Tipo de archivo no permitido (${file.mimetype}). Usa JPG, PNG o WebP.`
      );
      err.code = 'INVALID_IMAGE_MIME';
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  }
});

export function parseMultipartPayload(req, res, next) {
  try {
    if (!req.body?.product) {
      return res.status(400).json({ error: 'Faltan los datos del producto.' });
    }
    if (!req.body?.imageManifest) {
      return res.status(400).json({ error: 'Falta el manifiesto de fotografías.' });
    }

    req.parsedProduct = JSON.parse(req.body.product);
    req.parsedImageManifest = JSON.parse(req.body.imageManifest);
    return next();
  } catch {
    return res.status(400).json({
      error: 'Los datos enviados no tienen formato JSON válido.'
    });
  }
}
