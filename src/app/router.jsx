import { Route, Routes } from 'react-router-dom';
import { CatalogPage } from '../pages/CatalogPage.jsx';
import { ProductPage } from '../pages/ProductPage.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<CatalogPage />} />
      <Route path="/reloj/:slug" element={<ProductPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
