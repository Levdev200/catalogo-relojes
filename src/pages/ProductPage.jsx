import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { siteConfig } from '../config/site.js';
import { useProducts } from '../hooks/useProducts.js';
import { formatPrice } from '../utils/formatPrice.js';
import { AvailabilityBadge } from '../components/AvailabilityBadge.jsx';
import { ImageGallery } from '../components/ImageGallery.jsx';
import { WhatsAppButton } from '../components/WhatsAppButton.jsx';

const SPEC_LABELS = [
  { key: 'movement', label: 'Movimiento' },
  { key: 'gender', label: 'Género' },
  { key: 'caseMaterial', label: 'Material de caja' },
  { key: 'strapMaterial', label: 'Material de correa' },
  { key: 'color', label: 'Color' },
  { key: 'caseDiameterMm', label: 'Diámetro de caja', format: (val) => `${val} mm` },
  { key: 'waterResistance', label: 'Resistencia al agua' },
  { key: 'warranty', label: 'Garantía' }
];

function getFilledSpecifications(specifications) {
  if (!specifications || typeof specifications !== 'object') return [];
  return SPEC_LABELS.reduce((items, spec) => {
    const rawValue = specifications[spec.key];
    if (rawValue === undefined || rawValue === null) return items;
    const trimmed = String(rawValue).trim();
    if (!trimmed) return items;
    items.push({
      key: spec.key,
      label: spec.label,
      value: spec.format ? spec.format(rawValue) : trimmed
    });
    return items;
  }, []);
}

export function ProductPage() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { products, loading, error, reload } = useProducts();

  const product = products.find((item) => item.slug === slug);

  useEffect(() => {
    if (product) {
      document.title = `${product.brand} ${product.model} | ${siteConfig.siteTitle}`;
    } else if (!loading) {
      document.title = `Reloj no encontrado | ${siteConfig.siteTitle}`;
    }
  }, [product, loading]);

  const handleBack = () => {
    if (location.state?.fromCatalog) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const backControl = location.state?.fromCatalog ? (
    <button type="button" className="back-nav__btn" onClick={handleBack}>
      <ArrowLeft size={18} aria-hidden="true" />
      <span>Volver al catálogo</span>
    </button>
  ) : (
    <Link to="/" className="back-nav__btn" style={{ textDecoration: 'none' }}>
      <ArrowLeft size={18} aria-hidden="true" />
      <span>Volver al catálogo</span>
    </Link>
  );

  if (loading) {
    return (
      <div>
        <div className="back-nav">{backControl}</div>
        <div className="state-box" role="status" aria-live="polite">
          <p className="state-box__title">Cargando ficha del reloj...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="back-nav">{backControl}</div>
        <div className="state-box" role="alert">
          <h1 className="state-box__title">No se pudo cargar la información</h1>
          <p className="state-box__text">{error}</p>
          <button type="button" className="btn btn--primary" onClick={reload}>
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div>
        <div className="back-nav">{backControl}</div>
        <div className="state-box">
          <h1 className="state-box__title">Reloj no encontrado</h1>
          <p className="state-box__text">
            La pieza que buscas no está disponible en el catálogo o el enlace cambió.
          </p>
          <Link to="/" className="btn btn--primary">
            Ir al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const filledSpecs = getFilledSpecifications(product.specifications);
  const fullName = `${product.brand} ${product.model}`;

  return (
    <article aria-labelledby="product-title">
      <div className="back-nav">{backControl}</div>

      <div className="product-detail">
        <ImageGallery images={product.images} productName={fullName} />

        <div className="product-info">
          <header>
            <p className="product-info__brand">{product.brand}</p>
            <h1 id="product-title" className="product-info__title">
              {product.model}
            </h1>
            {product.reference ? (
              <p className="product-info__reference">Ref. {product.reference}</p>
            ) : null}
          </header>

          <div className="product-info__price-row">
            <p className="product-info__price">{formatPrice(product.price)}</p>
            <AvailabilityBadge availability={product.availability} />
          </div>

          {product.description ? (
            <p className="product-info__description">{product.description}</p>
          ) : null}

          {filledSpecs.length > 0 ? (
            <section aria-labelledby="specs-heading">
              <h2 id="specs-heading" className="specs-section__title">
                Características
              </h2>
              <dl className="specs-list">
                {filledSpecs.map((spec) => (
                  <div key={spec.key} className="specs-list__item">
                    <dt className="specs-list__term">{spec.label}</dt>
                    <dd className="specs-list__value">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          <WhatsAppButton product={product} />
        </div>
      </div>
    </article>
  );
}
