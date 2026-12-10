import { siteConfig } from '../config/site.js';

const formatter = new Intl.NumberFormat(siteConfig.locale, {
  style: 'currency',
  currency: siteConfig.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

export function formatPrice(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    return '';
  }
  return formatter.format(Math.round(amount));
}
