export const WHATSAPP_PLACEHOLDER = 'CONFIGURAR_NUMERO_WHATSAPP';

export const siteConfig = {
  currency: 'COP',
  locale: 'es-CO',
  whatsappNumber: '573195818452',
  siteTitle: 'Catálogo de relojes',
  siteHeaderTitle: 'CATÁLOGO',
  siteHeaderSubtitle: 'Relojes seleccionados',
  canonicalBaseUrl: ''
};

export function isWhatsAppConfigured(number) {
  if (typeof number !== 'string') return false;
  const trimmed = number.trim();
  if (!trimmed || trimmed === WHATSAPP_PLACEHOLDER) return false;
  return /^[1-9]\d{7,14}$/.test(trimmed);
}

export function buildWhatsAppMessage(product) {
  if (!product) return '';
  const brand = String(product.brand || '').trim();
  const model = String(product.model || '').trim();
  const reference = product.reference ? String(product.reference).trim() : '';
  const refSuffix = reference ? ` (${reference})` : '';
  const watchLabel = `${brand} ${model}${refSuffix}`.trim();

  if (product.availability === 'out_of_stock') {
    return `Hola, estoy interesado en el reloj ${watchLabel} que aparece en tu catálogo. ¿Es posible conseguirlo bajo encargo?`;
  }

  return `Hola, estoy interesado en el reloj ${watchLabel} que aparece en tu catálogo. ¿Sigue disponible?`;
}

export function buildWhatsAppUrl(product, number) {
  if (!isWhatsAppConfigured(number) || !product) {
    return null;
  }
  const message = buildWhatsAppMessage(product);
  return `https://wa.me/${number.trim()}?text=${encodeURIComponent(message)}`;
}
