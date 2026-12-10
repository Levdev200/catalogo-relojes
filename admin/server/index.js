import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';
import { createLocalOnlyMiddleware } from './middleware/localOnly.js';
import { createProductsRouter } from './routes/products.js';
import { createBackupRouter } from './routes/backup.js';
import { MAX_IMAGE_FILE_SIZE_BYTES } from './schemas/productSchema.js';
import { CatalogStore } from './services/catalogStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

export const ADMIN_HOST = '127.0.0.1';
export const ADMIN_PORT = 3001;

export function createApp({
  catalogPath = path.join(PROJECT_ROOT, 'public', 'data', 'catalog.json'),
  imagesRootDir = path.join(PROJECT_ROOT, 'public', 'images', 'watches'),
  backupsDir = path.join(PROJECT_ROOT, 'backups'),
  allowedHosts,
  allowedOrigins,
  allowDynamicLoopbackPortForTests = false,
  store: customStore
} = {}) {
  const app = express();
  app.disable('x-powered-by');

  const store =
    customStore ||
    new CatalogStore({
      catalogPath,
      imagesRootDir,
      backupsDir
    });

  app.use(
    createLocalOnlyMiddleware({
      allowedHosts,
      allowedOrigins,
      allowDynamicLoopbackPortForTests
    })
  );

  app.use(express.json({ limit: '1mb' }));

  // Serve watch images read-only so the local admin panel always renders fresh uploads
  app.use(
    '/images/watches',
    express.static(imagesRootDir, {
      fallthrough: false,
      index: false
    })
  );

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      host: ADMIN_HOST,
      port: ADMIN_PORT,
      timestamp: new Date().toISOString()
    });
  });

  app.use('/api/products', createProductsRouter({ store }));
  app.use('/api/backup', createBackupRouter({ catalogPath, imagesRootDir, backupsDir }));

  // Centralized error handler
  app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        const maxMb = Math.round(MAX_IMAGE_FILE_SIZE_BYTES / (1024 * 1024));
        return res.status(413).json({
          error: `La imagen supera el tamaño máximo permitido de ${maxMb} MiB.`
        });
      }
      return res.status(400).json({
        error: `Error al recibir las imágenes: ${err.message}`
      });
    }

    const status = err.statusCode || err.status || 500;
    const message =
      status >= 500
        ? 'Ocurrió un error interno en la API administrativa.'
        : err.message || 'Solicitud inválida.';

    return res.status(status).json({
      error: message,
      ...(err.details ? { details: err.details } : {})
    });
  });

  return { app, store };
}

export function startAdminServer() {
  const { app } = createApp();
  const server = app.listen(ADMIN_PORT, ADMIN_HOST, () => {
    console.log(`API administrativa escuchando en http://${ADMIN_HOST}:${ADMIN_PORT}`);
  });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startAdminServer();
}
