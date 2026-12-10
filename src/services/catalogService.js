const CATALOG_URL = '/data/catalog.json';

let cachedCatalog = null;
let inFlightPromise = null;

export function clearCatalogCache() {
  cachedCatalog = null;
  inFlightPromise = null;
}

export async function fetchCatalog({ force = false } = {}) {
  if (!force && cachedCatalog) {
    return cachedCatalog;
  }

  if (!force && inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = fetch(CATALOG_URL, {
    headers: {
      Accept: 'application/json'
    }
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`No se pudo cargar el catálogo (HTTP ${response.status}).`);
      }
      const data = await response.json();
      if (!data || !Array.isArray(data.products)) {
        throw new Error('El formato del catálogo no es válido.');
      }
      cachedCatalog = data;
      return data;
    })
    .finally(() => {
      inFlightPromise = null;
    });

  return inFlightPromise;
}
