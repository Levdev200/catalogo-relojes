import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const PLACEHOLDER_SRC = '/images/placeholder-watch.svg';

export function ImageGallery({ images = [], productName = 'Reloj' }) {
  const safeImages = Array.isArray(images) && images.length > 0 ? images : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedIds, setFailedIds] = useState(() => new Set());
  const touchStartXRef = useRef(null);

  const count = safeImages.length;

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
    setFailedIds(new Set());
  }, [productName, count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowLeft') {
        goPrev();
      } else if (event.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, goPrev, goNext]);

  const markFailed = (key) => {
    setFailedIds((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  if (count === 0) {
    return (
      <div className="gallery">
        <div className="gallery__stage">
          <img
            src={PLACEHOLDER_SRC}
            alt={`Sin fotografía disponible para ${productName}`}
            width={960}
            height={960}
            className="gallery__main-img"
          />
        </div>
      </div>
    );
  }

  const current = safeImages[activeIndex] || safeImages[0];
  const currentKey = current.id || String(activeIndex);
  const isFailed = failedIds.has(currentKey);
  const mediumSrc = !isFailed && current.sizes?.medium ? current.sizes.medium : PLACEHOLDER_SRC;
  const largeSrc = !isFailed && current.sizes?.large ? current.sizes.large : mediumSrc;
  const srcSet =
    !isFailed && current.sizes?.card && current.sizes?.medium && current.sizes?.large
      ? `${current.sizes.card} 480w, ${current.sizes.medium} 960w, ${current.sizes.large} 1440w`
      : undefined;
  const altText = current.alt || `Fotografía ${activeIndex + 1} de ${productName}`;

  const handleKeyDownStage = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (event) => {
    touchStartXRef.current = event.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartXRef.current === null || count <= 1) return;
    const endX = event.changedTouches?.[0]?.clientX;
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartXRef.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) {
        goPrev();
      } else {
        goNext();
      }
    }
    touchStartXRef.current = null;
  };

  return (
    <div
      className="gallery"
      onKeyDown={handleKeyDownStage}
      aria-label={`Galería de fotografías de ${productName}`}
    >
      <div
        className="gallery__stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          className="gallery__main-btn"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Ampliar imagen ${activeIndex + 1} de ${count}`}
        >
          <img
            src={mediumSrc}
            srcSet={srcSet}
            sizes="(max-width: 1023px) 100vw, 55vw"
            alt={altText}
            width={960}
            height={960}
            className="gallery__main-img"
            onError={() => markFailed(currentKey)}
          />
        </button>

        {count > 1 ? (
          <>
            <button
              type="button"
              className="gallery__nav-btn gallery__nav-btn--prev"
              onClick={goPrev}
              aria-label="Fotografía anterior"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="gallery__nav-btn gallery__nav-btn--next"
              onClick={goNext}
              aria-label="Siguiente fotografía"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <span className="gallery__counter" aria-live="polite">
              {activeIndex + 1} / {count}
            </span>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="gallery__thumbs" role="list" aria-label="Miniaturas">
          {safeImages.map((img, index) => {
            const thumbKey = img.id || String(index);
            const thumbSrc =
              !failedIds.has(thumbKey) && img.sizes?.card ? img.sizes.card : PLACEHOLDER_SRC;
            const isActive = index === activeIndex;
            return (
              <button
                key={thumbKey}
                type="button"
                className={`gallery__thumb ${isActive ? 'gallery__thumb--active' : ''}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Ver fotografía ${index + 1} de ${count}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <img
                  src={thumbSrc}
                  alt={img.alt || `Miniatura ${index + 1}`}
                  width={68}
                  height={68}
                  loading="lazy"
                  className="gallery__thumb-img"
                  onError={() => markFailed(thumbKey)}
                />
              </button>
            );
          })}
        </div>
      ) : null}

      {lightboxOpen ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada de ${productName}`}
        >
          <div className="lightbox__header">
            <span className="lightbox__counter">
              {activeIndex + 1} / {count}
            </span>
            <button
              type="button"
              className="filter-panel__close"
              onClick={() => setLightboxOpen(false)}
              aria-label="Cerrar vista ampliada"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="lightbox__body">
            {count > 1 ? (
              <button
                type="button"
                className="gallery__nav-btn gallery__nav-btn--prev"
                onClick={goPrev}
                aria-label="Fotografía anterior"
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
            ) : null}
            <img
              src={largeSrc}
              alt={altText}
              className="lightbox__img"
              onError={() => markFailed(currentKey)}
            />
            {count > 1 ? (
              <button
                type="button"
                className="gallery__nav-btn gallery__nav-btn--next"
                onClick={goNext}
                aria-label="Siguiente fotografía"
              >
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
