import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBackup } from '../admin/server/services/backupService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

async function main() {
  const result = await createBackup({
    catalogPath: path.join(PROJECT_ROOT, 'public', 'data', 'catalog.json'),
    imagesRootDir: path.join(PROJECT_ROOT, 'public', 'images', 'watches'),
    backupsDir: path.join(PROJECT_ROOT, 'backups'),
    reason: 'cli-manual'
  });

  console.log(`Copia de seguridad creada correctamente: ${result.backupName}`);
  console.log(`Ubicación: ${result.backupPath}`);
  console.log(`Productos respaldados: ${result.productCount}`);
}

main().catch((err) => {
  console.error(`Error al crear la copia de seguridad: ${err.message}`);
  process.exit(1);
});
