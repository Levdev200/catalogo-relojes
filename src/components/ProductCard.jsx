import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { formatPrice } from '../utils/formatPrice.js';
import { AvailabilityBadge } from './AvailabilityBadge.jsx';

const PLACEHOLDER_SRC = '/images/placeholder-watch.svg';

function getSubtleSpecsLabel(specifications) {
  if (!specifications) return '';
  const parts = [];
  const size = specifications.caseDiameterMm;
  if (size !== undefined && size !== null && String(size).trim() !== '') {
    parts.push(`${size} mm`);
  }
  const movement = specifications.movement;
  if (movement && String(movement).trim()) {
    parts.push(String(movement).trim());
  }
  return parts.join(' · ');
}

export function ProductCard({ product, priority = false, eagerFirst = false }) {
  const location = useLocation();
  const [imgError, setImgError] = useState(false);

  const primaryImage = product.images?.[0];
  const cardSrc = !imgError && primaryImage?.sizes?.card ? primaryImage.sizes.card : PLACEHOLDER_SRC;
  const mediumSrc = !imgError && primaryImage?.sizes?.medium ? primaryImage.sizes.medium : null;
  const srcSet = !imgError && primaryImage?.sizes?.card && mediumSrc
    ? `${primaryImage.sizes.card} 480w, ${mediumSrc} 960w`
    : undefined;

  const altText =
    primaryImage?.alt || `Fotografía del reloj ${product.brand} ${product.model}`;
  const subtleSpecs = getSubtleSpecsLabel(product.specifications);

  return (
    <article className="product-card">
      <Link
        to={`/reloj/${product.slug}`}
        state={{ fromCatalog: true, search: location.search }}
        className="product-card__link"
      >
        <div className="product-card__media">
          <img
            src={cardSrc}
            srcSet={srcSet}
            sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
            alt={altText}
            width={480}
            height={600}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={eagerFirst ? 'high' : undefined}
            decoding="async"
            className="product-card__img"
            onError={() => setImgError(true)}
          />
          {subtleSpecs ? (
            <span className="product-card__media-specs">{subtleSpecs}</span>
          ) : null}
        </div>
        <div className="product-card__body">
          <span className="product-card__brand">{product.brand}</span>
          <h2 className="product-card__model">{product.model}</h2>
          <div className="product-card__footer">
            <span className="product-card__price">{formatPrice(product.price)}</span>
            <AvailabilityBadge availability={product.availability} />
          </div>
        </div>
      </Link>
    </article>
  );
}
