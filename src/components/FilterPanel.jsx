import { useEffect } from 'react';
import { X } from 'lucide-react';
import { validatePriceRange } from '../utils/filters.js';

export function FilterPanel({
  isOpen,
  onClose,
  filters,
  movements,
  sizes,
  onChangeFilter,
  onClearFilters,
  hasActive
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const priceError = validatePriceRange(filters.minPrice, filters.maxPrice);

  return (
    <>
      <div className="filter-backdrop" onClick={onClose} aria-hidden="true" />
      <section
        id="catalog-filters"
        className="filter-panel"
        aria-label="Filtros del catálogo"
      >
        <div className="filter-panel__header">
          <h2 className="filter-panel__title">Filtros</h2>
          <button
            type="button"
            className="filter-panel__close"
            onClick={onClose}
            aria-label="Cerrar filtros"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="filter-panel__fields">
          <div className="filter-field">
            <label htmlFor="filter-movement" className="filter-field__label">
              Movimiento
            </label>
            <select
              id="filter-movement"
              className="filter-field__control"
              value={filters.movement}
              onChange={(event) => onChangeFilter('movement', event.target.value)}
            >
              <option value="">Todos</option>
              {movements.map((movement) => (
                <option key={movement} value={movement}>
                  {movement}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="filter-size" className="filter-field__label">
              Tamaño de caja
            </label>
            <select
              id="filter-size"
              className="filter-field__control"
              value={filters.size}
              onChange={(event) => onChangeFilter('size', event.target.value)}
            >
              <option value="">Todos</option>
              {sizes.map((size) => (
                <option key={size} value={String(size)}>
                  {size} mm
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="filter-min-price" className="filter-field__label">
              Precio mínimo (COP)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="1000"
              inputMode="numeric"
              className="filter-field__control"
              placeholder="Ej. 200000"
              value={filters.minPrice}
              onChange={(event) => onChangeFilter('minPrice', event.target.value)}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="filter-max-price" className="filter-field__label">
              Precio máximo (COP)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="1000"
              inputMode="numeric"
              className="filter-field__control"
              placeholder="Ej. 800000"
              value={filters.maxPrice}
              onChange={(event) => onChangeFilter('maxPrice', event.target.value)}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="filter-availability" className="filter-field__label">
              Disponibilidad
            </label>
            <select
              id="filter-availability"
              className="filter-field__control"
              value={filters.availability}
              onChange={(event) => onChangeFilter('availability', event.target.value)}
            >
              <option value="all">Todos</option>
              <option value="available">Disponible</option>
              <option value="out_of_stock">Bajo encargo</option>
            </select>
          </div>
        </div>

        {priceError ? (
          <p className="filter-panel__error" role="alert">
            {priceError}
          </p>
        ) : null}

        <div className="filter-panel__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClearFilters}
            disabled={!hasActive}
          >
            Limpiar filtros
          </button>
          <button type="button" className="btn btn--primary" onClick={onClose}>
            Aplicar
          </button>
        </div>
      </section>
    </>
  );
}
