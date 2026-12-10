import { Search, X } from 'lucide-react';

export function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar">
      <Search className="search-bar__icon" size={18} aria-hidden="true" />
      <label htmlFor="catalog-search" className="sr-only">
        Buscar por marca o modelo
      </label>
      <input
        id="catalog-search"
        type="search"
        className="search-bar__input"
        placeholder="Buscar por marca o modelo..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
      />
      {value ? (
        <button
          type="button"
          className="search-bar__clear"
          onClick={() => onChange('')}
          aria-label="Limpiar búsqueda"
        >
          <X size={16} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
