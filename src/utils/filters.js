import { sortProducts } from './sortProducts.js';

export const DEFAULT_FILTERS = {
  query: '',
  movement: '',
  size: '',
  minPrice: '',
  maxPrice: '',
  availability: 'all'
};

export function normalizeText(value) {
  if (value == null) return '';
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function parsePriceValue(value) {
  if (value === '' || value === null || value === undefined) return null;
  const cleaned = String(value).replace(/[^\d]/g, '');
  if (!cleaned) return null;
  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

export function validatePriceRange(minPrice, maxPrice) {
  const min = parsePriceValue(minPrice);
  const max = parsePriceValue(maxPrice);
  if (min !== null && max !== null && min > max) {
    return 'El precio mínimo no puede ser mayor que el precio máximo.';
  }
  return '';
}

export function extractMovements(products) {
  if (!Array.isArray(products)) return [];
  const movementMap = new Map();
  for (const product of products) {
    const raw = product?.specifications?.movement;
    if (raw && String(raw).trim()) {
      const label = String(raw).trim();
      const key = normalizeText(label);
      if (!movementMap.has(key)) {
        movementMap.set(key, label);
      }
    }
  }
  return Array.from(movementMap.values()).sort((a, b) =>
    a.localeCompare(b, 'es', { sensitivity: 'base' })
  );
}

export function extractSizes(products) {
  if (!Array.isArray(products)) return [];
  const sizeSet = new Set();
  for (const product of products) {
    const raw = product?.specifications?.caseDiameterMm;
    if (raw !== undefined && raw !== null && raw !== '') {
      const num = Number(raw);
      if (Number.isFinite(num) && num > 0) {
        sizeSet.add(num);
      }
    }
  }
  return Array.from(sizeSet).sort((a, b) => a - b);
}

export function filterProducts(products, filters = DEFAULT_FILTERS) {
  if (!Array.isArray(products)) return [];

  const normalizedQuery = normalizeText(filters.query);
  const selectedMovement = filters.movement ? normalizeText(filters.movement) : '';
  const selectedSize =
    filters.size !== '' && filters.size !== null && filters.size !== undefined
      ? Number(filters.size)
      : null;
  const min = parsePriceValue(filters.minPrice);
  const max = parsePriceValue(filters.maxPrice);
  const availability = filters.availability || 'all';

  const filtered = products.filter((product) => {
    if (!product) return false;

    if (normalizedQuery) {
      const brandNorm = normalizeText(product.brand);
      const modelNorm = normalizeText(product.model);
      const combined = `${brandNorm} ${modelNorm}`.trim();
      const matchesQuery =
        brandNorm.includes(normalizedQuery) ||
        modelNorm.includes(normalizedQuery) ||
        combined.includes(normalizedQuery);
      if (!matchesQuery) return false;
    }

    if (selectedMovement) {
      const productMovement = normalizeText(product.specifications?.movement);
      if (productMovement !== selectedMovement) {
        return false;
      }
    }

    if (selectedSize !== null && Number.isFinite(selectedSize)) {
      const productSize = Number(product.specifications?.caseDiameterMm);
      if (!Number.isFinite(productSize) || productSize !== selectedSize) {
        return false;
      }
    }

    if (min !== null && product.price < min) {
      return false;
    }

    if (max !== null && product.price > max) {
      return false;
    }

    if (availability === 'available' || availability === 'out_of_stock') {
      if (product.availability !== availability) {
        return false;
      }
    }

    return true;
  });

  return sortProducts(filtered);
}

export function hasActiveFilters(filters) {
  return Boolean(
    (filters.query && filters.query.trim()) ||
      (filters.movement && filters.movement.trim()) ||
      (filters.size !== '' && filters.size !== null && filters.size !== undefined) ||
      (filters.minPrice !== '' && filters.minPrice !== null && filters.minPrice !== undefined) ||
      (filters.maxPrice !== '' && filters.maxPrice !== null && filters.maxPrice !== undefined) ||
      (filters.availability && filters.availability !== 'all')
  );
}

export function parseFiltersFromSearchParams(searchParams) {
  const availabilityParam = searchParams.get('availability');
  const availability =
    availabilityParam === 'available' || availabilityParam === 'out_of_stock'
      ? availabilityParam
      : 'all';

  return {
    query: searchParams.get('q') || '',
    movement: searchParams.get('movement') || '',
    size: searchParams.get('size') || '',
    minPrice: searchParams.get('min') || '',
    maxPrice: searchParams.get('max') || '',
    availability
  };
}

export function buildSearchParamsFromFilters(filters) {
  const params = new URLSearchParams();
  if (filters.query && filters.query.trim()) {
    params.set('q', filters.query.trim());
  }
  if (filters.movement && filters.movement.trim()) {
    params.set('movement', filters.movement.trim());
  }
  if (filters.size !== '' && filters.size !== null && filters.size !== undefined) {
    const parsedSize = Number(filters.size);
    if (Number.isFinite(parsedSize) && parsedSize > 0) {
      params.set('size', String(parsedSize));
    }
  }
  const min = parsePriceValue(filters.minPrice);
  if (min !== null) {
    params.set('min', String(min));
  }
  const max = parsePriceValue(filters.maxPrice);
  if (max !== null) {
    params.set('max', String(max));
  }
  if (filters.availability === 'available' || filters.availability === 'out_of_stock') {
    params.set('availability', filters.availability);
  }
  return params;
}
