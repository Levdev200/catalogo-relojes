import { NavLink, Outlet } from 'react-router-dom';

export function AdminLayout() {
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header__inner">
          <div className="admin-header__brand">
            <p className="admin-header__title">Administrador local</p>
            <p className="admin-header__subtitle">
              Catálogo de relojes · Solo disponible en 127.0.0.1
            </p>
          </div>
          <nav className="admin-nav" aria-label="Navegación administrativa">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `admin-nav__link ${isActive ? 'admin-nav__link--active' : ''}`
              }
            >
              Resumen
            </NavLink>
            <NavLink
              to="/relojes"
              className={({ isActive }) =>
                `admin-nav__link ${isActive ? 'admin-nav__link--active' : ''}`
              }
            >
              Relojes
            </NavLink>
            <NavLink
              to="/relojes/nuevo"
              className={({ isActive }) =>
                `admin-nav__link ${isActive ? 'admin-nav__link--active' : ''}`
              }
            >
              Agregar reloj
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
