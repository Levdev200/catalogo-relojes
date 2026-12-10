import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { fetchAdminCatalog } from './api.js';
import { AdminLayout } from './components/AdminLayout.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { ProductList } from './pages/ProductList.jsx';
import { ProductForm } from './pages/ProductForm.jsx';

export function App() {
  const [catalog, setCatalog] = useState({ schemaVersion: 1, updatedAt: null, products: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminCatalog();
      setCatalog(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo conectar con la API administrativa local (127.0.0.1:3001).'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminLayout />}>
          <Route
            index
            element={
              <Dashboard
                catalog={catalog}
                loading={loading}
                error={error}
                onReload={loadCatalog}
              />
            }
          />
          <Route
            path="relojes"
            element={
              <ProductList
                catalog={catalog}
                loading={loading}
                error={error}
                onReload={loadCatalog}
              />
            }
          />
          <Route
            path="relojes/nuevo"
            element={
              <ProductForm catalog={catalog} loading={loading} onReload={loadCatalog} />
            }
          />
          <Route
            path="relojes/:id/editar"
            element={
              <ProductForm catalog={catalog} loading={loading} onReload={loadCatalog} />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
