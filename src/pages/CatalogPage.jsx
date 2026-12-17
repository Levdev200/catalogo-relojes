import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { siteConfig } from '../config/site.js';
import { useProducts } from '../hooks/useProducts.js';
import {
  DEFAULT_FILTERS,
  buildSearchParamsFromFilters,
  extractMovements,
  extractSizes,
  filterProducts,
  hasActiveFilters,
  parseFiltersFromSearchParams
} from '../utils/filters.js';
import { SearchBar } from '../components/SearchBar.jsx';
import { FilterPanel } from '../components/FilterPanel.jsx';
import { ProductGrid } from '../components/ProductGrid.jsx';

function countActiveSecondaryFilters(filters) {
  let count = 0;
  if (filters.movement) count += 1;
  if (filters.size !== '') count += 1;
  if (filters.minPrice !== '') count += 1;
  if (filters.maxPrice !== '') count += 1;
  if (filters.availability && filters.availability !== 'all') count += 1;
  return count;
}

export function CatalogPage() {
  const { products, loading, error, reload } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    document.title = siteConfig.siteTitle;
  }, []);

  const filters = useMemo(() => parseFiltersFromSearchParams(searchParams), [searchParams]);
  const movements = useMemo(() => extractMovements(products), [products]);
  const sizes = useMemo(() => extractSizes(products), [products]);
  const filteredProducts = useMemo(() => filterProducts(products, filters), [products, filters]);

  const active = hasActiveFilters(filters);
  const secondaryCount = countActiveSecondaryFilters(filters);

  const updateFilters = (patch) => {
    const next = { ...filters, ...patch };
    const nextParams = buildSearchParamsFromFilters(next);
    setSearchParams(nextParams, { replace: true });
  };

  const handleClearFilters = () => {
    setSearchParams(buildSearchParamsFromFilters(DEFAULT_FILTERS), { replace: true });
  };

  const resultLabel =
    filteredProducts.length === 1 ? '1 reloj' : `${filteredProducts.length} relojes`;

  return (
    <div>
      <h1 className="sr-only">Catálogo de relojes</h1>

      <section className="catalog-controls" aria-label="Búsqueda y filtros">
        <div className="catalog-toolbar">
          <SearchBar
            value={filters.query}
            onChange={(value) => updateFilters({ query: value })}
          />
          <button
            type="button"
            className="filter-toggle-btn"
            aria-expanded={filtersOpen}
            aria-controls="catalog-filters"
            onClick={() => setFiltersOpen((prev) => !prev)}
          >
            <SlidersHorizontal size={18} aria-hidden="true" />
            <span>Filtros</span>
            {secondaryCount > 0 ? (
              <span className="filter-toggle-btn__count" aria-label={`${secondaryCount} filtros activos`}>
                {secondaryCount}
              </span>
            ) : null}
          </button>
        </div>

        <FilterPanel
          isOpen={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          filters={filters}
          movements={movements}
          sizes={sizes}
          onChangeFilter={(key, value) => updateFilters({ [key]: value })}
          onClearFilters={handleClearFilters}
          hasActive={active}
        />
      </section>

      {loading ? (
        <div className="state-box" role="status" aria-live="polite">
          <p className="state-box__title">Cargando catálogo...</p>
          <p className="state-box__text">Un momento por favor.</p>
        </div>
      ) : null}

      {!loading && error ? (
        <div className="state-box" role="alert">
          <h2 className="state-box__title">No se pudo cargar el catálogo</h2>
          <p className="state-box__text">{error}</p>
          <button type="button" className="btn btn--primary" onClick={reload}>
            Reintentar
          </button>
        </div>
      ) : null}

      {!loading && !error && products.length === 0 ? (
        <div className="state-box">
          <h2 className="state-box__title">Aún no hay relojes publicados</h2>
          <p className="state-box__text">
            El catálogo está vacío en este momento. Vuelve pronto para ver las piezas disponibles.
          </p>
        </div>
      ) : null}

      {!loading && !error && products.length > 0 ? (
        <>
          <div className="catalog-meta">
            <p className="catalog-meta__count" aria-live="polite">
              Mostrando {resultLabel}
            </p>
            {active && filteredProducts.length > 0 ? (
              <button type="button" className="btn btn--ghost" onClick={handleClearFilters}>
                Limpiar filtros
              </button>
            ) : null}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="state-box">
              <h2 className="state-box__title">No encontramos relojes con esos criterios</h2>
              <p className="state-box__text">
                Prueba con otra búsqueda o limpia los filtros activos para ver todo el catálogo.
              </p>
              <button type="button" className="btn btn--secondary" onClick={handleClearFilters}>
                Limpiar filtros
              </button>
            </div>
          ) : (
            <ProductGrid products={filteredProducts} />
          )}
        </>
      ) : null}
    </div>
  );
}
