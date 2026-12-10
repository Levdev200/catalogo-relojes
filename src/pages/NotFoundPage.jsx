import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site.js';

export function NotFoundPage() {
  useEffect(() => {
    document.title = `Página no encontrada | ${siteConfig.siteTitle}`;
  }, []);

  return (
    <div className="state-box">
      <h1 className="state-box__title">Página no encontrada</h1>
      <p className="state-box__text">
        La ruta solicitada no existe dentro del catálogo.
      </p>
      <Link to="/" className="btn btn--primary">
        Volver al catálogo
      </Link>
    </div>
  );
}
