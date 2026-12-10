import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteAdminProduct, formatCop, resolveAdminImageUrl } from '../api.js';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';

function normalize(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function ProductList({ catalog, loading, error, onReload }) {
  const [query, setQuery] = useState('');
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const products = catalog?.products || [];

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return products;
    return products.filter((p) => {
      const text = normalize(`${p.brand} ${p.model}`);
      return text.includes(q);
    });
  }, [products, query]);

  const handleConfirmDelete = async () => {
    if (!targetDelete) return;
    setDeleteBusy(true);
    setActionError('');
    setActionMessage('');
    try {
      await deleteAdminProduct(targetDelete.id);
      setActionMessage(
        `Se eliminó "${targetDelete.brand} ${targetDelete.model}" y se creó un respaldo previo.`
      );
      setTargetDelete(null);
      await onReload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No se pudo eliminar el reloj.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Relojes</h1>
          <p className="page-header__subtitle">
            {products.length === 1 ? '1 reloj registrado' : `${products.length} relojes registrados`}
          </p>
        </div>
        <Link to="/relojes/nuevo" className="btn btn--primary">
          <Plus size={18} aria-hidden="true" />
          <span>Agregar reloj</span>
        </Link>
      </div>

      {error ? (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      ) : null}

      {actionMessage ? (
        <div className="alert alert--success" role="status">
          {actionMessage}
        </div>
      ) : null}

      {actionError ? (
        <div className="alert alert--error" role="alert">
          {actionError}
        </div>
      ) : null}

      <div style={{ marginBottom: '16px' }}>
        <label htmlFor="admin-search" className="field__label" style={{ display: 'block', marginBottom: '6px' }}>
          Buscar por marca o modelo
        </label>
        <input
          id="admin-search"
          type="search"
          className="search-input"
          placeholder="Escribe marca o modelo..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="card">Cargando relojes...</div>
      ) : filtered.length === 0 ? (
        <div className="card">
          {products.length === 0
            ? 'Todavía no hay relojes en el catálogo. Usa "Agregar reloj" para crear el primero.'
            : 'No hay relojes que coincidan con la búsqueda.'}
        </div>
      ) : (
        <table className="product-table">
          <thead>
            <tr>
              <th>Foto</th>
              <th>Marca y modelo</th>
              <th>Referencia</th>
              <th>Precio COP</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => {
              const thumb = product.images?.[0]?.sizes?.card;
              const isAvailable = product.availability === 'available';
              return (
                <tr key={product.id}>
                  <td>
                    {thumb ? (
                      <img
                        src={resolveAdminImageUrl(thumb)}
                        alt={product.images?.[0]?.alt || `${product.brand} ${product.model}`}
                        className="product-table__thumb"
                      />
                    ) : (
                      <span>Sin foto</span>
                    )}
                  </td>
                  <td>
                    <strong>{product.brand}</strong>
                    <div>{product.model}</div>
                  </td>
                  <td>{product.reference || '—'}</td>
                  <td>{formatCop(product.price)}</td>
                  <td>
                    <span
                      className={`status-pill status-pill--${
                        isAvailable ? 'available' : 'out_of_stock'
                      }`}
                    >
                      {isAvailable ? 'Disponible' : 'Agotado'}
                    </span>
                  </td>
                  <td>
                    <div className="actions-row">
                      <Link
                        to={`/relojes/${product.id}/editar`}
                        className="btn btn--secondary btn--sm"
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>Editar</span>
                      </Link>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => setTargetDelete(product)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <ConfirmDialog
        isOpen={Boolean(targetDelete)}
        title="Eliminar reloj"
        message={
          targetDelete
            ? `¿Seguro que deseas eliminar "${targetDelete.brand} ${targetDelete.model}"? Se creará una copia de seguridad automática antes de borrarlo.`
            : ''
        }
        confirmLabel="Sí, eliminar"
        busy={deleteBusy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTargetDelete(null)}
      />
    </div>
  );
}
