/* [FILE]: src/features/almacen/components/ImagenInsumoUploader.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoDrawer.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module almacen/components/ImagenInsumoUploader
 * @description Bloque de imagen del insumo — solo visible en modo
 * edición (mismo criterio ya documentado en InsumoDrawer.jsx: subida
 * restringida a edición para evitar archivos huérfanos en Storage).
 * Maneja su propio cropSrc/ModalRecortarImagen — mismo patrón ya
 * aplicado en EtapaInformacion.jsx (recetario): el estado de recorte
 * vive donde se consume, no en el componente padre.
 *
 * @param {object}   props
 * @param {object}   props.form            - necesita form.imagen_url, form.nombre
 * @param {boolean}  props.actionLoading
 * @param {Function} props.onImagenUpload  - (file) => void
 */
import { useState } from 'react';
import { ModalRecortarImagen } from '@/features/recetario/components/ModalRecortarImagen';

export function ImagenInsumoUploader({ form, actionLoading, onImagenUpload }) {
  const [cropSrc, setCropSrc] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCropSrc(reader.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div>
      <label className="eyebrow-morae block mb-3">
        Imagen del insumo
      </label>
      <div
        className="relative rounded-md overflow-hidden"
        style={{ border: '1px solid var(--morae-border-soft)' }}
      >
        {form.imagen_url ? (
          <div className="relative" style={{ aspectRatio: '4/3' }}>
            <img
              src={form.imagen_url}
              alt={form.nombre}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
              style={{ backgroundColor: 'rgba(42,27,20,0.45)' }}
            >
              <label className="cursor-pointer btn-morae text-xs">
                Cambiar imagen
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={actionLoading}
                  onChange={handleFileSelect}
                />
              </label>
            </div>
          </div>
        ) : (
          <label
            className="flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
            style={{ minHeight: 80, backgroundColor: 'var(--morae-ivory)' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--morae-champagne)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--morae-ivory)'}
          >
            <span className="text-2xl">📷</span>
            <span className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>
              {actionLoading ? 'Subiendo...' : 'Subir imagen · JPG, PNG o WebP · máx. 2MB'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={actionLoading}
              onChange={handleFileSelect}
            />
          </label>
        )}
      </div>

      <ModalRecortarImagen
        src={cropSrc}
        onConfirmar={(file) => {
          onImagenUpload(file);
          setCropSrc(null);
        }}
        onCancelar={() => setCropSrc(null)}
      />
    </div>
  );
}
/* [END OF MODIFICATION]: ImagenInsumoUploader.jsx — extraído sin
   cambios de comportamiento. cropSrc y ModalRecortarImagen se mueven
   aquí desde InsumoDrawer.jsx (único consumidor). */