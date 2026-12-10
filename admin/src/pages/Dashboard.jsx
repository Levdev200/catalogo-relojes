import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, List, Plus } from 'lucide-react';
import { triggerAdminBackup } from '../api.js';

function findCatalogWarnings(products) {
  const warnings = [];
  for (const p of products) {
    if (!p.brand || !p.model) {
      warnings.push(`El producto ${p.id} no tiene marca o modelo.`);
    }
    if (typeof p.price !== 'number' || !Number.isInteger(p.price) || p.price <= 0) {
      warnings.push(`El reloj ${p.brand || ''} ${p.model || ''} tiene un precio inválido.`);
    }
    if (!Array.isArray(p.images) || p.images.length === 0) {
      warnings.push(`El reloj ${p.brand || ''} ${p.model || ''} no tiene fotografías.`);
    }
  }
  return warnings;
}

export function Dashboard({ catalog, loading, error, onReload }) {
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupMessage, setBackupMessage] = useState('');
  const [backupError, setBackupError] = useState('');

  const products = catalog?.products || [];
  const totalCount = products.length;
  const availableCount = products.filter((p) => p.availability === 'available').length;
  const outOfStockCount = products.filter((p) => p.availability === 'out_of_stock').length;
  const warnings = findCatalogWarnings(products);

  const handleBackup = async () => {
    setBackupBusy(true);
    setBackupMessage('');
    setBackupError('');
    try {
      const { backup } = await triggerAdminBackup();
      setBackupMessage(
        `Copia de seguridad creada: ${backup.backupName} (${backup.productCount} relojes).`
      );
    } catch (err) {
      setBackupError(
        err instanceof Error ? err.message : 'No se pudo crear la copia de seguridad.'
      );
    } finally {
      setBackupBusy(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Resumen del catálogo</h1>
          <p className="page-header__subtitle">
            Administra los relojes locales antes de revisar y publicar con Git.
          </p>
        </div>
        <Link to="/relojes/nuevo" className="btn btn--primary">
          <Plus size={18} aria-hidden="true" />
          <span>Agregar reloj</span>
        </Link>
      </div>

      {error ? (
        <div className="alert alert--error" role="alert">
          {error}{' '}
          <button type="button" className="btn btn--secondary btn--sm" onClick={onReload}>
            Reintentar
          </button>
        </div>
      ) : null}

      {backupMessage ? (
        <div className="alert alert--success" role="status">
          {backupMessage}
        </div>
      ) : null}

      {backupError ? (
        <div className="alert alert--error" role="alert">
          {backupError}
        </div>
      ) : null}

      {warnings.length > 0 ? (
        <div className="alert alert--error" role="alert">
          <strong>Advertencias de validación detectadas:</strong>
          <ul>
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="stats-grid">
        <div className="card">
          <p className="stat-card__label">Total de relojes</p>
          <p className="stat-card__value">{loading ? '—' : totalCount}</p>
        </div>
        <div className="card">
          <p className="stat-card__label">Disponibles</p>
          <p className="stat-card__value">{loading ? '—' : availableCount}</p>
        </div>
        <div className="card">
          <p className="stat-card__label">Agotados (Bajo encargo)</p>
          <p className="stat-card__value">{loading ? '—' : outOfStockCount}</p>
        </div>
      </div>

      <section className="card">
        <h2 className="form-section__title">Acciones rápidas</h2>
        <div className="actions-row">
          <Link to="/relojes" className="btn btn--secondary">
            <List size={18} aria-hidden="true" />
            <span>Ver listado de relojes</span>
          </Link>
          <Link to="/relojes/nuevo" className="btn btn--secondary">
            <Plus size={18} aria-hidden="true" />
            <span>Agregar reloj</span>
          </Link>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleBackup}
            disabled={backupBusy || loading}
          >
            <Archive size={18} aria-hidden="true" />
            <span>{backupBusy ? 'Creando respaldo...' : 'Crear copia de seguridad'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
