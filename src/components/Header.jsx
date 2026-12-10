import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site.js';

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="site-header__link" aria-label={`${siteConfig.siteHeaderTitle} - Ir al inicio`}>
          <p className="site-header__title">{siteConfig.siteHeaderTitle}</p>
          <p className="site-header__subtitle">{siteConfig.siteHeaderSubtitle}</p>
        </Link>
      </div>
    </header>
  );
}
