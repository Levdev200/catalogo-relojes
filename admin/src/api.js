export const ADMIN_API_BASE = 'http://127.0.0.1:3001';
export const MAX_IMAGE_FILE_SIZE_BYTES = 15 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

export function formatCop(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '';
  return copFormatter.format(amount);
}

export function resolveAdminImageUrl(relativeUrl) {
  if (!relativeUrl) return '';
  if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
    return relativeUrl;
  }
  return `${ADMIN_API_BASE}${relativeUrl}`;
}

async function parseJsonResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Error en la solicitud (HTTP ${response.status}).`);
  }
  return data;
}

export async function fetchAdminCatalog() {
  const response = await fetch(`${ADMIN_API_BASE}/api/products`);
  return parseJsonResponse(response);
}

export async function createAdminProduct(formData) {
  const response = await fetch(`${ADMIN_API_BASE}/api/products`, {
    method: 'POST',
    body: formData
  });
  return parseJsonResponse(response);
}

export async function updateAdminProduct(productId, formData) {
  const response = await fetch(`${ADMIN_API_BASE}/api/products/${productId}`, {
    method: 'PUT',
    body: formData
  });
  return parseJsonResponse(response);
}

export async function deleteAdminProduct(productId) {
  const response = await fetch(`${ADMIN_API_BASE}/api/products/${productId}`, {
    method: 'DELETE'
  });
  return parseJsonResponse(response);
}

export async function triggerAdminBackup() {
  const response = await fetch(`${ADMIN_API_BASE}/api/backup`, {
    method: 'POST'
  });
  return parseJsonResponse(response);
}
