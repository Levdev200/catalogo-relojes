import { z } from 'zod';

export const MAX_IMAGE_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MiB
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_AVAILABILITY = ['available', 'out_of_stock'];
export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function optionalTrimmedString(maxLength) {
  return z.preprocess(
    (val) => {
      if (val === undefined || val === null) return undefined;
      const trimmed = String(val).trim();
      return trimmed === '' ? undefined : trimmed;
    },
    z.string().max(maxLength).optional()
  );
}

const optionalDiameterSchema = z.preprocess(
  (val) => {
    if (val === undefined || val === null || val === '') return undefined;
    const num = typeof val === 'number' ? val : Number(val);
    return Number.isNaN(num) ? val : num;
  },
  z
    .number({ invalid_type_error: 'El diámetro de caja debe ser un número válido.' })
    .positive('El diámetro de caja debe ser mayor que 0.')
    .max(100, 'El diámetro de caja no puede superar 100 mm.')
    .optional()
);

export const specificationsSchema = z
  .object({
    movement: optionalTrimmedString(100),
    gender: optionalTrimmedString(60),
    caseMaterial: optionalTrimmedString(120),
    strapMaterial: optionalTrimmedString(120),
    color: optionalTrimmedString(80),
    caseDiameterMm: optionalDiameterSchema,
    waterResistance: optionalTrimmedString(60),
    warranty: optionalTrimmedString(120)
  })
  .optional()
  .transform((specs) => {
    if (!specs) return undefined;
    const cleaned = {};
    for (const [key, value] of Object.entries(specs)) {
      if (value !== undefined) {
        cleaned[key] = value;
      }
    }
    return Object.keys(cleaned).length > 0 ? cleaned : undefined;
  });

export const productInputSchema = z.object({
  brand: z
    .string({ required_error: 'La marca es obligatoria.' })
    .trim()
    .min(1, 'La marca es obligatoria.')
    .max(120, 'La marca no puede superar 120 caracteres.'),
  model: z
    .string({ required_error: 'El modelo es obligatorio.' })
    .trim()
    .min(1, 'El modelo es obligatorio.')
    .max(160, 'El modelo no puede superar 160 caracteres.'),
  reference: optionalTrimmedString(120),
  price: z.preprocess(
    (val) => {
      if (typeof val === 'number') return val;
      if (typeof val === 'string' && val.trim() !== '') {
        const parsed = Number(val);
        return Number.isNaN(parsed) ? val : parsed;
      }
      return val;
    },
    z
      .number({
        required_error: 'El precio es obligatorio.',
        invalid_type_error: 'El precio debe ser un número entero.'
      })
      .int('El precio en COP debe ser un número entero sin decimales.')
      .positive('El precio debe ser mayor a 0.')
  ),
  availability: z.enum(['available', 'out_of_stock'], {
    errorMap: () => ({ message: 'La disponibilidad debe ser available u out_of_stock.' })
  }),
  description: optionalTrimmedString(2000),
  specifications: specificationsSchema
});

export const imageManifestItemSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('existing'),
    imageId: z.string().regex(UUID_REGEX, 'El identificador de imagen existente no es válido.'),
    alt: z.string().trim().max(300).optional().default('')
  }),
  z.object({
    type: z.literal('new'),
    uploadIndex: z.number().int().nonnegative(),
    alt: z.string().trim().max(300).optional().default('')
  })
]);

export const imageManifestSchema = z
  .array(imageManifestItemSchema)
  .min(1, 'Debes incluir al menos una fotografía para publicar el reloj.');

export const storedImageSchema = z.object({
  id: z.string().regex(UUID_REGEX, 'ID de imagen inválido.'),
  alt: z.string().max(300),
  sizes: z.object({
    card: z.string().min(1),
    medium: z.string().min(1),
    large: z.string().min(1)
  })
});

export const storedProductSchema = z.object({
  id: z.string().regex(UUID_REGEX, 'ID de producto inválido.'),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug inválido.'),
  brand: z.string().trim().min(1),
  model: z.string().trim().min(1),
  reference: z.string().trim().min(1).optional(),
  price: z.number().int().positive(),
  availability: z.enum(['available', 'out_of_stock']),
  description: z.string().trim().min(1).optional(),
  specifications: specificationsSchema,
  images: z.array(storedImageSchema).min(1, 'Todo producto debe tener al menos una imagen.'),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export const catalogSchema = z.object({
  schemaVersion: z.literal(1),
  updatedAt: z.string().datetime(),
  products: z.array(storedProductSchema)
});

export function normalizeSlugPart(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildBaseSlug({ brand, model, reference }) {
  const parts = [normalizeSlugPart(brand), normalizeSlugPart(model)];
  if (reference) {
    const refPart = normalizeSlugPart(reference);
    if (refPart) parts.push(refPart);
  }
  const joined = parts.filter(Boolean).join('-');
  return joined || 'reloj';
}

export function ensureUniqueSlug(baseSlug, products, ignoreProductId = null) {
  const used = new Set(
    products
      .filter((p) => p.id !== ignoreProductId)
      .map((p) => p.slug)
  );
  if (!used.has(baseSlug)) return baseSlug;
  let counter = 2;
  while (used.has(`${baseSlug}-${counter}`)) {
    counter += 1;
  }
  return `${baseSlug}-${counter}`;
}
