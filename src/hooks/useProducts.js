import { useCallback, useEffect, useState } from 'react';
import { fetchCatalog } from '../services/catalogService.js';
import { sortProducts } from '../utils/sortProducts.js';

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError('');
    try {
      const catalog = await fetchCatalog({ force });
      setProducts(sortProducts(catalog.products));
      setUpdatedAt(catalog.updatedAt || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error al cargar el catálogo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  const reload = useCallback(() => load(true), [load]);

  return {
    products,
    updatedAt,
    loading,
    error,
    reload
  };
}
