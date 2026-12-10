export const PUBLIC_AVAILABILITY_LABELS = {
  available: 'Disponible',
  out_of_stock: 'Bajo encargo'
};

export function getPublicAvailabilityLabel(availability) {
  return PUBLIC_AVAILABILITY_LABELS[availability] || 'Bajo encargo';
}

function getAvailabilityRank(availability) {
  return availability === 'available' ? 0 : 1;
}

function getTimestamp(isoDate) {
  if (!isoDate) return 0;
  const parsed = Date.parse(isoDate);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function sortProducts(products) {
  if (!Array.isArray(products)) return [];
  return [...products].sort((a, b) => {
    const rankDiff = getAvailabilityRank(a.availability) - getAvailabilityRank(b.availability);
    if (rankDiff !== 0) return rankDiff;
    return getTimestamp(b.createdAt) - getTimestamp(a.createdAt);
  });
}
