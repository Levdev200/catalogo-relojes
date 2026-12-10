import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { restoreBackup } from '../admin/server/services/backupService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

async function listBackups(backupsDir) {
  try {
    const entries = await fs.readdir(backupsDir, { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory() && e.name.startsWith('backup-'))
      .map((e) => e.name)
      .sort()
      .reverse();
  } catch (err) {
    if (err && err.code === 'ENOENT') return [];
    throw err;
  }
}

async function main() {
  const backupsDir = path.join(PROJECT_ROOT, 'backups');
  const catalogPath = path.join(PROJECT_ROOT, 'public', 'data', 'catalog.json');
  const imagesRootDir = path.join(PROJECT_ROOT, 'public', 'images', 'watches');

  const args = process.argv.slice(2);
  const backupArg = args.find((a) => a.startsWith('--backup='))?.split('=')[1] || args[0];
  const useLatest = args.includes('--latest');

  const available = await listBackups(backupsDir);
  if (available.length === 0) {
    console.error('No hay copias de seguridad disponibles en la carpeta backups/.');
    process.exit(1);
  }

  let selectedName = backupArg;
  if (useLatest && !selectedName) {
    selectedName = available[0];
  }

  if (!selectedName) {
    console.log('Copias de seguridad disponibles (de más reciente a más antigua):');
    for (const name of available) {
      console.log(` - ${name}`);
    }
    console.log('\nUso: npm run restore -- --backup=<nombre-de-carpeta>');
    console.log('   o: npm run restore -- --latest');
    process.exit(0);
  }

  const targetPath = path.isAbsolute(selectedName)
    ? selectedName
    : path.join(backupsDir, selectedName);

  const result = await restoreBackup({
    backupPath: targetPath,
    catalogPath,
    imagesRootDir,
    backupsDir,
    keepSafetyBackup: true
  });

  console.log(`Catálogo restaurado correctamente (${result.restoredProducts} relojes).`);
  if (result.preRestoreBackup) {
    console.log(
      `Se conservó una copia previa del estado anterior en: ${result.preRestoreBackup.backupName}`
    );
  }
}

main().catch((err) => {
  console.error(`Error al restaurar copia de seguridad: ${err.message}`);
  process.exit(1);
});
