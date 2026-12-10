import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_HOST, createApp } from '../../admin/server/index.js';
import { MAX_IMAGE_FILE_SIZE_BYTES } from '../../admin/server/schemas/productSchema.js';
import { restoreBackup } from '../../admin/server/services/backupService.js';

const ADMIN_ORIGIN = 'http://127.0.0.1:5174';

async function createSamplePngBuffer(color = { r: 20, g: 40, b: 80 }) {
  return sharp({
    create: {
      width: 1600,
      height: 1600,
      channels: 3,
      background: color
    }
  })
    .png()
    .toBuffer();
}

describe('API administrativa local', () => {
  let tempDir;
  let catalogPath;
  let imagesRootDir;
  let backupsDir;
  let app;
  let store;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'catalogo-relojes-test-'));
    catalogPath = path.join(tempDir, 'public', 'data', 'catalog.json');
    imagesRootDir = path.join(tempDir, 'public', 'images', 'watches');
    backupsDir = path.join(tempDir, 'backups');

    await fs.mkdir(path.dirname(catalogPath), { recursive: true });
    await fs.mkdir(imagesRootDir, { recursive: true });
    await fs.mkdir(backupsDir, { recursive: true });
    await fs.writeFile(
      catalogPath,
      JSON.stringify({
        schemaVersion: 1,
        updatedAt: '2026-12-03T20:00:00.000Z',
        products: []
      }),
      'utf8'
    );

    const created = createApp({
      catalogPath,
      imagesRootDir,
      backupsDir,
      allowDynamicLoopbackPortForTests: true
    });
    app = created.app;
    store = created.store;
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('escucha únicamente en loopback (127.0.0.1)', async () => {
    expect(ADMIN_HOST).toBe('127.0.0.1');
    const server = await new Promise((resolve) => {
      const s = app.listen(0, ADMIN_HOST, () => resolve(s));
    });
    try {
      const address = server.address();
      expect(address.address).toBe('127.0.0.1');
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('rechaza encabezados Host no permitidos y orígenes externos', async () => {
    const badHost = await request(app)
      .get('/api/health')
      .set('Host', 'evil.example.com');
    expect(badHost.status).toBe(403);

    const badOrigin = await request(app)
      .get('/api/products')
      .set('Origin', 'https://attacker.example');
    expect(badOrigin.status).toBe(403);

    const missingOriginWrite = await request(app).post('/api/backup');
    expect(missingOriginWrite.status).toBe(403);
  });

  it('responde health check y lectura inicial del catálogo', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');

    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body.products).toEqual([]);
  });

  it('crea un producto válido con variantes WebP 480, 960 y 1440', async () => {
    const pngBuffer = await createSamplePngBuffer();
    const product = {
      brand: 'Aurora Ejemplo',
      model: 'Prueba Uno',
      reference: 'AU-01',
      price: 450000,
      availability: 'available',
      specifications: {
        movement: 'Cuarzo',
        caseDiameterMm: 42
      }
    };
    const manifest = [{ type: 'new', uploadIndex: 0, alt: 'Vista frontal' }];

    const res = await request(app)
      .post('/api/products')
      .set('Origin', ADMIN_ORIGIN)
      .field('product', JSON.stringify(product))
      .field('imageManifest', JSON.stringify(manifest))
      .attach('images', pngBuffer, { filename: 'watch.png', contentType: 'image/png' });

    expect(res.status).toBe(201);
    const created = res.body.product;
    expect(created.slug).toBe('aurora-ejemplo-prueba-uno-au-01');
    expect(created.images).toHaveLength(1);

    const imgId = created.images[0].id;
    for (const width of [480, 960, 1440]) {
      const filePath = path.join(imagesRootDir, created.id, `${imgId}-${width}.webp`);
      const stat = await fs.stat(filePath);
      expect(stat.size).toBeGreaterThan(0);
    }
  });

  it('rechaza marca vacía, modelo vacío, precio inválido y estado no permitido', async () => {
    const pngBuffer = await createSamplePngBuffer();
    const manifest = [{ type: 'new', uploadIndex: 0, alt: 'Foto' }];

    const cases = [
      { brand: '', model: 'M1', price: 100000, availability: 'available' },
      { brand: 'B1', model: '  ', price: 100000, availability: 'available' },
      { brand: 'B1', model: 'M1', price: 0, availability: 'available' },
      { brand: 'B1', model: 'M1', price: 100.5, availability: 'available' },
      { brand: 'B1', model: 'M1', price: 100000, availability: 'sold' }
    ];

    for (const badProduct of cases) {
      const res = await request(app)
        .post('/api/products')
        .set('Origin', ADMIN_ORIGIN)
        .field('product', JSON.stringify(badProduct))
        .field('imageManifest', JSON.stringify(manifest))
        .attach('images', pngBuffer, { filename: 'watch.png', contentType: 'image/png' });

      expect(res.status).toBe(400);
    }
  });

  it('rechaza tipos de archivo no permitidos, imágenes corruptas y exceso de 15 MiB', async () => {
    const product = {
      brand: 'Aurora',
      model: 'Test',
      price: 300000,
      availability: 'available'
    };
    const manifest = [{ type: 'new', uploadIndex: 0, alt: 'Foto' }];

    const badMime = await request(app)
      .post('/api/products')
      .set('Origin', ADMIN_ORIGIN)
      .field('product', JSON.stringify(product))
      .field('imageManifest', JSON.stringify(manifest))
      .attach('images', Buffer.from('texto plano'), {
        filename: 'notas.txt',
        contentType: 'text/plain'
      });
    expect(badMime.status).toBe(400);

    const corruptImage = await request(app)
      .post('/api/products')
      .set('Origin', ADMIN_ORIGIN)
      .field('product', JSON.stringify(product))
      .field('imageManifest', JSON.stringify(manifest))
      .attach('images', Buffer.from('not-really-a-png-file'), {
        filename: 'fake.png',
        contentType: 'image/png'
      });
    expect(corruptImage.status).toBe(400);

    const oversizedBuffer = Buffer.alloc(MAX_IMAGE_FILE_SIZE_BYTES + 1);
    const tooBig = await request(app)
      .post('/api/products')
      .set('Origin', ADMIN_ORIGIN)
      .field('product', JSON.stringify(product))
      .field('imageManifest', JSON.stringify(manifest))
      .attach('images', oversizedBuffer, {
        filename: 'huge.png',
        contentType: 'image/png'
      });
    expect(tooBig.status).toBe(413);
  });

  it('edita, reordena y elimina fotografías manteniendo integridad y respaldo', async () => {
    const png1 = await createSamplePngBuffer({ r: 10, g: 10, b: 10 });
    const png2 = await createSamplePngBuffer({ r: 200, g: 200, b: 200 });

    const createRes = await request(app)
      .post('/api/products')
      .set('Origin', ADMIN_ORIGIN)
      .field(
        'product',
        JSON.stringify({
          brand: 'Aurora',
          model: 'Crono',
          price: 500000,
          availability: 'available'
        })
      )
      .field(
        'imageManifest',
        JSON.stringify([{ type: 'new', uploadIndex: 0, alt: 'Primera' }])
      )
      .attach('images', png1, { filename: 'one.png', contentType: 'image/png' });

    expect(createRes.status).toBe(201);
    const created = createRes.body.product;
    const firstImageId = created.images[0].id;

    // Add second image BEFORE the first image
    const reorderRes = await request(app)
      .put(`/api/products/${created.id}`)
      .set('Origin', ADMIN_ORIGIN)
      .field(
        'product',
        JSON.stringify({
          brand: 'Aurora',
          model: 'Crono',
          price: 520000,
          availability: 'out_of_stock'
        })
      )
      .field(
        'imageManifest',
        JSON.stringify([
          { type: 'new', uploadIndex: 0, alt: 'Nueva principal' },
          { type: 'existing', imageId: firstImageId, alt: 'Secundaria' }
        ])
      )
      .attach('images', png2, { filename: 'two.png', contentType: 'image/png' });

    expect(reorderRes.status).toBe(200);
    expect(reorderRes.body.product.images).toHaveLength(2);
    expect(reorderRes.body.product.images[0].alt).toBe('Nueva principal');
    expect(reorderRes.body.product.images[1].id).toBe(firstImageId);
    const secondImageId = reorderRes.body.product.images[0].id;

    // Remove firstImageId
    const removeImgRes = await request(app)
      .put(`/api/products/${created.id}`)
      .set('Origin', ADMIN_ORIGIN)
      .field(
        'product',
        JSON.stringify({
          brand: 'Aurora',
          model: 'Crono',
          price: 520000,
          availability: 'out_of_stock'
        })
      )
      .field(
        'imageManifest',
        JSON.stringify([{ type: 'existing', imageId: secondImageId, alt: 'Única' }])
      );

    expect(removeImgRes.status).toBe(200);
    expect(removeImgRes.body.product.images).toHaveLength(1);

    await expect(
      fs.stat(path.join(imagesRootDir, created.id, `${firstImageId}-480.webp`))
    ).rejects.toThrow();
    await expect(
      fs.stat(path.join(imagesRootDir, created.id, `${secondImageId}-480.webp`))
    ).resolves.toBeDefined();
  });

  it('protege el catálogo e imágenes existentes ante un fallo de escritura atómica', async () => {
    const png = await createSamplePngBuffer();
    const createRes = await request(app)
      .post('/api/products')
      .set('Origin', ADMIN_ORIGIN)
      .field(
        'product',
        JSON.stringify({
          brand: 'Aurora',
          model: 'Estable',
          price: 400000,
          availability: 'available'
        })
      )
      .field(
        'imageManifest',
        JSON.stringify([{ type: 'new', uploadIndex: 0, alt: 'Original' }])
      )
      .attach('images', png, { filename: 'orig.png', contentType: 'image/png' });

    const created = createRes.body.product;
    const origImageId = created.images[0].id;

    vi.spyOn(store, 'writeCatalogAtomic').mockRejectedValueOnce(
      new Error('Fallo simulado de disco')
    );

    const failedUpdate = await request(app)
      .put(`/api/products/${created.id}`)
      .set('Origin', ADMIN_ORIGIN)
      .field(
        'product',
        JSON.stringify({
          brand: 'Aurora',
          model: 'Cambiado',
          price: 999000,
          availability: 'available'
        })
      )
      .field(
        'imageManifest',
        JSON.stringify([{ type: 'new', uploadIndex: 0, alt: 'Reemplazo' }])
      )
      .attach('images', png, { filename: 'new.png', contentType: 'image/png' });

    expect(failedUpdate.status).toBe(500);

    // Original JSON and original image must still exist intact
    const currentCatalog = await store.readCatalog();
    expect(currentCatalog.products).toHaveLength(1);
    expect(currentCatalog.products[0].model).toBe('Estable');
    expect(currentCatalog.products[0].images[0].id).toBe(origImageId);
    await expect(
      fs.stat(path.join(imagesRootDir, created.id, `${origImageId}-480.webp`))
    ).resolves.toBeDefined();
  });

  it('crea backup, elimina producto con respaldo y restaura correctamente', async () => {
    const png = await createSamplePngBuffer();
    const createRes = await request(app)
      .post('/api/products')
      .set('Origin', ADMIN_ORIGIN)
      .field(
        'product',
        JSON.stringify({
          brand: 'Boreal',
          model: 'Respaldo',
          price: 600000,
          availability: 'available'
        })
      )
      .field(
        'imageManifest',
        JSON.stringify([{ type: 'new', uploadIndex: 0, alt: 'Frente' }])
      )
      .attach('images', png, { filename: 'b.png', contentType: 'image/png' });

    const created = createRes.body.product;

    const backupRes = await request(app)
      .post('/api/backup')
      .set('Origin', ADMIN_ORIGIN);
    expect(backupRes.status).toBe(201);
    const manualBackupPath = backupRes.body.backup.backupPath;

    const delRes = await request(app)
      .delete(`/api/products/${created.id}`)
      .set('Origin', ADMIN_ORIGIN);
    expect(delRes.status).toBe(200);

    const afterDelete = await store.readCatalog();
    expect(afterDelete.products).toHaveLength(0);
    await expect(fs.stat(path.join(imagesRootDir, created.id))).rejects.toThrow();

    const restored = await restoreBackup({
      backupPath: manualBackupPath,
      catalogPath,
      imagesRootDir,
      backupsDir
    });
    expect(restored.restoredProducts).toBe(1);

    const afterRestore = await store.readCatalog();
    expect(afterRestore.products).toHaveLength(1);
    expect(afterRestore.products[0].id).toBe(created.id);
    await expect(
      fs.stat(path.join(imagesRootDir, created.id, `${created.images[0].id}-480.webp`))
    ).resolves.toBeDefined();
  });
});
