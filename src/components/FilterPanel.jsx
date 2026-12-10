import { useEffect } from 'react';
import { X } from 'lucide-react';
import { validatePriceRange } from '../utils/filters.js';

export function FilterPanel({
  isOpen,
  onClose,
  filters,
  brands,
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
            <label htmlFor="filter-brand" className="filter-field__label">
              Marca
            </label>
            <select
              id="filter-brand"
              className="filter-field__control"
              value={filters.brand}
              onChange={(event) => onChangeFilter('brand', event.target.value)}
            >
              <option value="">Todas las marcas</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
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
