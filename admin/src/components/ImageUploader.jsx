import { ArrowLeft, ArrowRight, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_FILE_SIZE_BYTES,
  resolveAdminImageUrl
} from '../api.js';

export function ImageUploader({ items, onChange, disabled = false }) {
  const [uploadError, setUploadError] = useState('');

  const handleFilesSelected = (event) => {
    setUploadError('');
    const fileList = Array.from(event.target.files || []);
    event.target.value = '';
    if (fileList.length === 0) return;

    const errors = [];
    const accepted = [];

    for (const file of fileList) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        errors.push(`"${file.name}" no tiene un formato permitido (usa JPG, PNG o WebP).`);
        continue;
      }
      if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
        errors.push(`"${file.name}" supera el límite de 15 MiB.`);
        continue;
      }
      accepted.push({
        key: `new-${crypto.randomUUID()}`,
        type: 'new',
        file,
        previewUrl: URL.createObjectURL(file),
        alt: ''
      });
    }

    if (errors.length > 0) {
      setUploadError(errors.join(' '));
    }

    if (accepted.length > 0) {
      onChange([...items, ...accepted]);
    }
  };

  const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  const removeItem = (index) => {
    const target = items[index];
    if (target?.type === 'new' && target.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }
    onChange(items.filter((_, idx) => idx !== index));
  };

  const updateAlt = (index, alt) => {
    const next = items.map((item, idx) => (idx === index ? { ...item, alt } : item));
    onChange(next);
  };

  return (
    <div>
      <div className="uploader-drop">
        <div>
          <strong>Fotografías del reloj</strong>
          <p className="field__hint">
            Recomendado: entre 4 y 6 fotografías (mínimo 1). Formatos JPG, PNG o WebP hasta 15 MiB.
          </p>
        </div>
        <label className="btn btn--secondary" style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}>
          <Upload size={16} aria-hidden="true" />
          <span>Seleccionar imágenes</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFilesSelected}
            disabled={disabled}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {uploadError ? (
        <div className="alert alert--error" role="alert">
          {uploadError}
        </div>
      ) : null}

      {items.length === 0 ? (
        <p className="field__hint">Todavía no has agregado fotografías.</p>
      ) : (
        <div className="image-list">
          {items.map((item, index) => {
            const previewSrc =
              item.type === 'existing'
                ? resolveAdminImageUrl(item.previewUrl)
                : item.previewUrl;
            return (
              <div key={item.key} className="image-item">
                <div className="image-item__preview-wrap">
                  {index === 0 ? (
                    <span className="image-item__badge">Principal</span>
                  ) : null}
                  <img
                    src={previewSrc}
                    alt={item.alt || `Vista previa ${index + 1}`}
                    className="image-item__preview"
                  />
                </div>

                <div className="field">
                  <label htmlFor={`alt-${item.key}`} className="field__label">
                    Texto alternativo (alt)
                  </label>
                  <input
                    id={`alt-${item.key}`}
                    type="text"
                    className="field__control"
                    placeholder="Ej. Vista frontal del reloj"
                    value={item.alt}
                    onChange={(event) => updateAlt(index, event.target.value)}
                    disabled={disabled}
                  />
                </div>

                <div className="image-item__controls">
                  <div>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => moveItem(index, -1)}
                      disabled={disabled || index === 0}
                      aria-label={`Mover imagen ${index + 1} hacia la izquierda`}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                    </button>{' '}
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => moveItem(index, 1)}
                      disabled={disabled || index === items.length - 1}
                      aria-label={`Mover imagen ${index + 1} hacia la derecha`}
                    >
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => removeItem(index)}
                    disabled={disabled}
                    aria-label={`Eliminar imagen ${index + 1}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Quitar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
