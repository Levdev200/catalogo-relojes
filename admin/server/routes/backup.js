import { Router } from 'express';
import { createBackup } from '../services/backupService.js';

export function createBackupRouter({ catalogPath, imagesRootDir, backupsDir }) {
  const router = Router();

  router.post('/', async (_req, res, next) => {
    try {
      const result = await createBackup({
        catalogPath,
        imagesRootDir,
        backupsDir,
        reason: 'manual'
      });
      res.status(201).json({ backup: result });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
