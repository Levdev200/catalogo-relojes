import { useEffect, useRef, useState } from 'react';
import { ImageUploader } from './ImageUploader.jsx';

function buildInitialState(initialProduct) {
  return {
    brand: initialProduct?.brand || '',
    model: initialProduct?.model || '',
    reference: initialProduct?.reference || '',
    price: initialProduct?.price !== undefined ? String(initialProduct.price) : '',
    availability: initialProduct?.availability || 'available',
    description: initialProduct?.description || '',
    specifications: {
      movement: initialProduct?.specifications?.movement || '',
      gender: initialProduct?.specifications?.gender || '',
      caseMaterial: initialProduct?.specifications?.caseMaterial || '',
      strapMaterial: initialProduct?.specifications?.strapMaterial || '',
      color: initialProduct?.specifications?.color || '',
      caseDiameterMm:
        initialProduct?.specifications?.caseDiameterMm !== undefined
          ? String(initialProduct.specifications.caseDiameterMm)
          : '',
      waterResistance: initialProduct?.specifications?.waterResistance || '',
      warranty: initialProduct?.specifications?.warranty || ''
    }
  };
}

function buildInitialImages(initialProduct) {
  if (!initialProduct?.images) return [];
  return initialProduct.images.map((img) => ({
    key: `existing-${img.id}`,
    type: 'existing',
    imageId: img.id,
    previewUrl: img.sizes?.card || img.sizes?.medium || '',
    alt: img.alt || ''
  }));
}

export function ProductEditor({
  initialProduct = null,
  submitting = false,
  serverError = '',
  onSubmit,
  onCancel,
  onRequestDelete
}) {
  const isEditing = Boolean(initialProduct);
  const [form, setForm] = useState(() => buildInitialState(initialProduct));
  const [images, setImages] = useState(() => buildInitialImages(initialProduct));
  const [validationError, setValidationError] = useState('');
  const latestImagesRef = useRef(images);
  latestImagesRef.current = images;

  useEffect(() => {
    setForm(buildInitialState(initialProduct));
    setImages(buildInitialImages(initialProduct));
    setValidationError('');
  }, [initialProduct]);

  useEffect(() => {
    return () => {
      for (const item of latestImagesRef.current) {
        if (item.type === 'new' && item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      }
    };
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateSpec = (field, value) => {
    setForm((prev) => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [field]: value
      }
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setValidationError('');

    const brand = form.brand.trim();
    const model = form.model.trim();
    const priceNumber = Number(form.price);

    if (!brand) {
      setValidationError('La marca es obligatoria.');
      return;
    }
    if (!model) {
      setValidationError('El modelo es obligatorio.');
      return;
    }
    if (!form.price || !Number.isInteger(priceNumber) || priceNumber <= 0) {
      setValidationError('El precio en COP debe ser un número entero mayor a 0.');
      return;
    }
    if (form.specifications.caseDiameterMm.trim() !== '') {
      const diameter = Number(form.specifications.caseDiameterMm);
      if (!Number.isFinite(diameter) || diameter <= 0) {
        setValidationError('El diámetro de caja debe ser un número mayor a 0.');
        return;
      }
    }
    if (images.length === 0) {
      setValidationError('Debes incluir al menos una fotografía.');
      return;
    }

    const cleanSpecs = {};
    for (const [key, val] of Object.entries(form.specifications)) {
      const trimmed = val.trim();
      if (trimmed !== '') {
        cleanSpecs[key] = key === 'caseDiameterMm' ? Number(trimmed) : trimmed;
      }
    }

    const productPayload = {
      brand,
      model,
      reference: form.reference.trim() || undefined,
      price: priceNumber,
      availability: form.availability,
      description: form.description.trim() || undefined,
      specifications: Object.keys(cleanSpecs).length > 0 ? cleanSpecs : undefined
    };

    const formData = new FormData();
    const manifest = [];
    let uploadIndex = 0;

    for (const item of images) {
      if (item.type === 'existing') {
        manifest.push({
          type: 'existing',
          imageId: item.imageId,
          alt: item.alt.trim()
        });
      } else {
        manifest.push({
          type: 'new',
          uploadIndex,
          alt: item.alt.trim()
        });
        formData.append('images', item.file);
        uploadIndex += 1;
      }
    }

    formData.append('product', JSON.stringify(productPayload));
    formData.append('imageManifest', JSON.stringify(manifest));

    onSubmit(formData);
  };

  const displayError = validationError || serverError;

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      {displayError ? (
        <div className="alert alert--error" role="alert">
          {displayError}
        </div>
      ) : null}

      <section className="card">
        <h2 className="form-section__title">Información general</h2>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="field-brand" className="field__label">
              Marca *
            </label>
            <input
              id="field-brand"
              type="text"
              className="field__control"
              value={form.brand}
              onChange={(e) => updateField('brand', e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="field-model" className="field__label">
              Modelo *
            </label>
            <input
              id="field-model"
              type="text"
              className="field__control"
              value={form.model}
              onChange={(e) => updateField('model', e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="field-reference" className="field__label">
              Referencia (opcional)
            </label>
            <input
              id="field-reference"
              type="text"
              className="field__control"
              value={form.reference}
              onChange={(e) => updateField('reference', e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="field">
            <label htmlFor="field-price" className="field__label">
              Precio COP *
            </label>
            <input
              id="field-price"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              className="field__control"
              placeholder="Ej. 450000"
              value={form.price}
              onChange={(e) => updateField('price', e.target.value)}
              disabled={submitting}
              required
            />
            <p className="field__hint">Ingresa el valor entero en pesos colombianos, sin puntos ni comas.</p>
          </div>

          <div className="field field--full">
            <label htmlFor="field-description" className="field__label">
              Descripción (opcional)
            </label>
            <textarea
              id="field-description"
              className="field__control"
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              disabled={submitting}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="form-section__title">Disponibilidad</h2>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="field-availability" className="field__label">
              Estado en inventario
            </label>
            <select
              id="field-availability"
              className="field__control"
              value={form.availability}
              onChange={(e) => updateField('availability', e.target.value)}
              disabled={submitting}
            >
              <option value="available">Disponible (en catálogo: Disponible)</option>
              <option value="out_of_stock">Agotado (en catálogo: Bajo encargo)</option>
            </select>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="form-section__title">Características opcionales</h2>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="spec-movement" className="field__label">
              Movimiento
            </label>
            <input
              id="spec-movement"
              type="text"
              className="field__control"
              placeholder="Ej. Cuarzo, Automático"
              value={form.specifications.movement}
              onChange={(e) => updateSpec('movement', e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="field">
            <label htmlFor="spec-gender" className="field__label">
              Género
            </label>
            <input
              id="spec-gender"
              type="text"
              className="field__control"
              placeholder="Ej. Hombre, Mujer, Unisex"
              value={form.specifications.gender}
              onChange={(e) => updateSpec('gender', e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="field">
            <label htmlFor="spec-caseMaterial" className="field__label">
              Material de caja
            </label>
            <input
              id="spec-caseMaterial"
              type="text"
              className="field__control"
              placeholder="Ej. Acero inoxidable"
              value={form.specifications.caseMaterial}
              onChange={(e) => updateSpec('caseMaterial', e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="field">
            <label htmlFor="spec-strapMaterial" className="field__label">
              Material de correa
            </label>
            <input
              id="spec-strapMaterial"
              type="text"
              className="field__control"
              placeholder="Ej. Cuero, Acero, Resina"
              value={form.specifications.strapMaterial}
              onChange={(e) => updateSpec('strapMaterial', e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="field">
            <label htmlFor="spec-color" className="field__label">
              Color
            </label>
            <input
              id="spec-color"
              type="text"
              className="field__control"
              value={form.specifications.color}
              onChange={(e) => updateSpec('color', e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="field">
            <label htmlFor="spec-diameter" className="field__label">
              Diámetro de caja (mm)
            </label>
            <input
              id="spec-diameter"
              type="number"
              min="1"
              step="0.1"
              className="field__control"
              placeholder="Ej. 42"
              value={form.specifications.caseDiameterMm}
              onChange={(e) => updateSpec('caseDiameterMm', e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="field">
            <label htmlFor="spec-water" className="field__label">
              Resistencia al agua
            </label>
            <input
              id="spec-water"
              type="text"
              className="field__control"
              placeholder="Ej. 5 ATM"
              value={form.specifications.waterResistance}
              onChange={(e) => updateSpec('waterResistance', e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="field">
            <label htmlFor="spec-warranty" className="field__label">
              Garantía
            </label>
            <input
              id="spec-warranty"
              type="text"
              className="field__control"
              placeholder="Ej. 12 meses"
              value={form.specifications.warranty}
              onChange={(e) => updateSpec('warranty', e.target.value)}
              disabled={submitting}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <ImageUploader items={images} onChange={setImages} disabled={submitting} />
      </section>

      <div className="actions-row" style={{ justifyContent: 'space-between' }}>
        <div className="actions-row">
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Guardar reloj'}
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancelar
          </button>
        </div>

        {isEditing && onRequestDelete ? (
          <button
            type="button"
            className="btn btn--danger"
            onClick={onRequestDelete}
            disabled={submitting}
          >
            Eliminar reloj
          </button>
        ) : null}
      </div>
    </form>
  );
}
