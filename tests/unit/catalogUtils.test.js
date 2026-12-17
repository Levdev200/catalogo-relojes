import { describe, expect, it } from 'vitest';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  isWhatsAppConfigured
} from '../../src/config/site.js';
import { formatPrice } from '../../src/utils/formatPrice.js';
import {
  extractMovements,
  extractSizes,
  filterProducts,
  normalizeText,
  validatePriceRange
} from '../../src/utils/filters.js';
import {
  getPublicAvailabilityLabel,
  sortProducts
} from '../../src/utils/sortProducts.js';
import {
  buildBaseSlug,
  ensureUniqueSlug,
  imageManifestSchema,
  productInputSchema
} from '../../admin/server/schemas/productSchema.js';
import { sampleCatalog } from '../fixtures/sampleCatalog.js';

describe('formatPrice', () => {
  it('formatea enteros en COP sin decimales', () => {
    const formatted = formatPrice(450000);
    expect(formatted).toContain('450.000');
  });

  it('retorna cadena vacía ante valores inválidos', () => {
    expect(formatPrice(-100)).toBe('');
    expect(formatPrice(Number.NaN)).toBe('');
  });
});

describe('normalizeText y búsqueda/filtros', () => {
  const products = sampleCatalog.products;

  it('normaliza mayúsculas y acentos', () => {
    expect(normalizeText('  Clásico Ónix  ')).toBe('clasico onix');
  });

  it('busca por marca sin distinguir acentos ni mayúsculas', () => {
    const res = filterProducts(products, { query: 'BOREAL', availability: 'all' });
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('22222222-2222-4222-8222-222222222222');
  });

  it('busca por modelo sin distinguir acentos ni mayúsculas', () => {
    const res = filterProducts(products, { query: 'onix', availability: 'all' });
    expect(res).toHaveLength(1);
    expect(res[0].model).toBe('Crono Ónix');
  });

  it('filtra por movimiento y extrae movimientos únicos ordenados', () => {
    expect(extractMovements(products)).toEqual(['Automático', 'Cuarzo']);
    const res = filterProducts(products, { movement: 'automatico', availability: 'all' });
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('22222222-2222-4222-8222-222222222222');
  });

  it('filtra por tamaño de caja y extrae tamaños ordenados', () => {
    expect(extractSizes(products)).toEqual([38, 40, 46]);
    const res = filterProducts(products, { size: '40', availability: 'all' });
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('11111111-1111-4111-8111-111111111111');
  });

  it('filtra por rango de precios mínimo y máximo', () => {
    const res = filterProducts(products, {
      minPrice: '400000',
      maxPrice: '800000',
      availability: 'all'
    });
    expect(res.map((p) => p.id)).toEqual([
      '11111111-1111-4111-8111-111111111111',
      '22222222-2222-4222-8222-222222222222'
    ]);
  });

  it('valida que el precio mínimo no supere el máximo', () => {
    expect(validatePriceRange('500000', '200000')).not.toBe('');
    expect(validatePriceRange('200000', '500000')).toBe('');
  });

  it('filtra por disponibilidad', () => {
    const avail = filterProducts(products, { availability: 'available' });
    expect(avail).toHaveLength(2);
    const out = filterProducts(products, { availability: 'out_of_stock' });
    expect(out).toHaveLength(1);
  });

  it('combina búsqueda, movimiento, tamaño, precio y disponibilidad manteniendo el orden', () => {
    const res = filterProducts(products, {
      query: 'aurora',
      movement: 'Cuarzo',
      size: '38',
      minPrice: '300000',
      maxPrice: '500000',
      availability: 'available'
    });
    expect(res.map((p) => p.id)).toEqual([
      '33333333-3333-4333-8333-333333333333'
    ]);
  });
});

describe('sortProducts y disponibilidad pública', () => {
  it('muestra disponibles primero y más recientes primero dentro de cada estado', () => {
    const sorted = sortProducts(sampleCatalog.products);
    expect(sorted.map((p) => p.id)).toEqual([
      '33333333-3333-4333-8333-333333333333', // available, Dec 2
      '11111111-1111-4111-8111-111111111111', // available, Dec 1
      '22222222-2222-4222-8222-222222222222'  // out_of_stock, Dec 3
    ]);
  });

  it('traduce estados internos a etiquetas públicas correctas', () => {
    expect(getPublicAvailabilityLabel('available')).toBe('Disponible');
    expect(getPublicAvailabilityLabel('out_of_stock')).toBe('Bajo encargo');
  });
});

describe('WhatsApp URL y mensajes', () => {
  it('detecta cuando el número es el placeholder pendiente', () => {
    expect(isWhatsAppConfigured('CONFIGURAR_NUMERO_WHATSAPP')).toBe(false);
    expect(isWhatsAppConfigured('+57 300 000 0000')).toBe(false);
    expect(isWhatsAppConfigured('573001112233')).toBe(true);
  });

  it('retorna null si el número no está configurado', () => {
    expect(buildWhatsAppUrl(sampleCatalog.products[0], 'CONFIGURAR_NUMERO_WHATSAPP')).toBeNull();
  });

  it('construye mensaje y URL codificada para reloj disponible', () => {
    const msg = buildWhatsAppMessage(sampleCatalog.products[0]);
    expect(msg).toBe(
      'Hola, estoy interesado en el reloj Aurora Ejemplo Clásico Nocturno (AU-100) que aparece en tu catálogo. ¿Sigue disponible?'
    );
    const url = buildWhatsAppUrl(sampleCatalog.products[0], '573001112233');
    expect(url).toBe(`https://wa.me/573001112233?text=${encodeURIComponent(msg)}`);
  });

  it('construye mensaje bajo encargo para reloj agotado', () => {
    const msg = buildWhatsAppMessage(sampleCatalog.products[1]);
    expect(msg).toBe(
      'Hola, estoy interesado en el reloj Boreal Ejemplo Crono Ónix (BR-200) que aparece en tu catálogo. ¿Es posible conseguirlo bajo encargo?'
    );
  });
});

describe('Slugs y validaciones del esquema', () => {
  it('normaliza acentos y evita colisiones de slug', () => {
    const base = buildBaseSlug({
      brand: 'Marca Élite',
      model: 'Edición Ñ',
      reference: 'REF 01'
    });
    expect(base).toBe('marca-elite-edicion-n-ref-01');

    const unique = ensureUniqueSlug(base, [{ id: '1', slug: base }]);
    expect(unique).toBe(`${base}-2`);
  });

  it('valida entradas del producto con Zod', () => {
    const ok = productInputSchema.safeParse({
      brand: 'Aurora',
      model: 'Solar',
      price: 350000,
      availability: 'available'
    });
    expect(ok.success).toBe(true);

    const invalidPrice = productInputSchema.safeParse({
      brand: 'Aurora',
      model: 'Solar',
      price: 350.5,
      availability: 'available'
    });
    expect(invalidPrice.success).toBe(false);

    const emptyBrand = productInputSchema.safeParse({
      brand: '   ',
      model: 'Solar',
      price: 350000,
      availability: 'available'
    });
    expect(emptyBrand.success).toBe(false);
  });

  it('exige al menos una imagen en el manifiesto', () => {
    expect(imageManifestSchema.safeParse([]).success).toBe(false);
    expect(
      imageManifestSchema.safeParse([{ type: 'new', uploadIndex: 0, alt: 'Frente' }]).success
    ).toBe(true);
  });
});
