import { getPublicAvailabilityLabel } from '../utils/sortProducts.js';

export function AvailabilityBadge({ availability }) {
  const status = availability === 'available' ? 'available' : 'out_of_stock';
  const label = getPublicAvailabilityLabel(status);

  return (
    <span className={`availability-badge availability-badge--${status}`}>
      <span className="availability-badge__dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
