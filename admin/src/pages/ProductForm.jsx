import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  createAdminProduct,
  deleteAdminProduct,
  updateAdminProduct
} from '../api.js';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { ProductEditor } from '../components/ProductEditor.jsx';

export function ProductForm({ catalog, loading, onReload }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const existingProduct = isEditing
    ? (catalog?.products || []).find((p) => p.id === id)
    : null;

  if (isEditing && loading) {
    return <div className="card">Cargando información del reloj...</div>;
  }

  if (isEditing && !loading && !existingProduct) {
    return (
      <div className="card">
        <h1 className="page-header__title">Reloj no encontrado</h1>
        <p className="page-header__subtitle">
          No existe un reloj con ese identificador en el catálogo actual.
        </p>
        <div style={{ marginTop: '16px' }}>
          <Link to="/relojes" className="btn btn--secondary">
            Volver al listado
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerError('');
    try {
      if (isEditing) {
        await updateAdminProduct(id, formData);
      } else {
        await createAdminProduct(formData);
      }
      await onReload();
      navigate('/relojes');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'No se pudo guardar el reloj.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!existingProduct) return;
    setDeleteBusy(true);
    setServerError('');
    try {
      await deleteAdminProduct(existingProduct.id);
      await onReload();
      navigate('/relojes');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'No se pudo eliminar el reloj.');
      setDeleteDialogOpen(false);
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">
            {isEditing ? `Editar: ${existingProduct.brand} ${existingProduct.model}` : 'Agregar reloj'}
          </h1>
          <p className="page-header__subtitle">
            Los cambios se guardan directamente en el catálogo local.
          </p>
        </div>
      </div>

      <ProductEditor
        initialProduct={existingProduct}
        submitting={submitting}
        serverError={serverError}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/relojes')}
        onRequestDelete={isEditing ? () => setDeleteDialogOpen(true) : undefined}
      />

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Eliminar reloj"
        message={
          existingProduct
            ? `¿Seguro que deseas eliminar "${existingProduct.brand} ${existingProduct.model}"? Se creará una copia de seguridad automática antes de borrarlo.`
            : ''
        }
        confirmLabel="Sí, eliminar"
        busy={deleteBusy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
