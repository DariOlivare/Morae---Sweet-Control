/* [FILE]: src/features/recetario/components/EtapaInformacion.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: Ninguno — elimina duplicación de cinta de íconos (Fase 2 WCAG, ítem 3)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Etapa 1 del wizard (también activa permanentemente
 * en modoEdicion). Encapsula: cinta de íconos, colores de acento,
 * imagen de portada (con su propio ModalRecortarImagen y cropSrc —
 * responsabilidad que antes vivía en el padre y solo se usaba aquí),
 * nombre, categoría/presentación, cantidad base, y — solo en edición
 * — el textarea de preparación con botón "Sugerir con IA".
 * ------------------------------------------------------------
 */
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ModalRecortarImagen } from './ModalRecortarImagen';
import { CintaIconos } from '@/features/almacen/components/CintaIconos';
import { ICONOS_RECETAS, PRESENTACIONES, COLORES_ACENTO, CATEGORIAS_RECETA } from '../constants';

export function EtapaInformacion({
  form, modoEdicion, actionLoading,
  onFormChange, onImagenUpload,
  sugiriendoIA, onSolicitarSugerenciaIA,
}) {
  const [cropSrc, setCropSrc] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCropSrc(reader.result);
    reader.readAsDataURL(file);
    e.target.value = ''; // permite seleccionar el mismo archivo otra vez
  };

  return (
    <div className="space-y-6">

      {/* Cinta de íconos consumiendo el componente compartido */}
      <CintaIconos
        iconos={ICONOS_RECETAS}
        seleccionado={form.icono}
        onSeleccionar={(emoji) => onFormChange('icono', emoji)}
        scrollStep={100}
        label="Ícono"
      />

      {/* Colores de acento */}
      <div>
        <label className="eyebrow-morae block mb-3">Color de ficha</label>
        <div className="flex gap-2">
          {COLORES_ACENTO.map(color => (
            <button
              key={color} type="button"
              onClick={() => onFormChange('colorAcento', color)}
              className="w-7 h-7 rounded-full transition-all duration-200"
              style={{
                backgroundColor: color,
                transform: form.colorAcento === color ? 'scale(1.25)' : 'scale(1)',
                boxShadow: form.colorAcento === color ? '0 0 0 2px var(--morae-champagne), 0 0 0 4px var(--morae-vino)' : 'none',
              }}
            />
          ))}
        </div>
      </div>

      {/* Imagen de portada — solo en edición */}
      {modoEdicion && (
        <div>
          <label className="eyebrow-morae block mb-3">
            Imagen de portada
          </label>
          <div
            className="relative rounded-md overflow-hidden"
            style={{ border: '1px solid var(--morae-border-soft)' }}
          >
            {form.imagenUrl ? (
              <div className="relative" style={{ aspectRatio: '16/7' }}>
                <img
                  src={form.imagenUrl}
                  alt="Portada de la receta"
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
                style={{
                  minHeight:       80,
                  backgroundColor: 'var(--morae-ivory)',
                }}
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
        </div>
      )}

      {/* Nombre */}
      <div>
        <label className="eyebrow-morae block mb-2">Nombre de la receta</label>
        <input
          type="text" maxLength={80} autoComplete="off" spellCheck="false"
          value={form.nombre} onChange={e => onFormChange('nombre', e.target.value)}
          placeholder="Ej. Gelatina Mosaico Clásica"
          className="input-morae-box"
        />
      </div>

      {/* Categoría + Presentación */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="eyebrow-morae block mb-2">Categoría</label>
          <select
            value={form.categoria} onChange={e => onFormChange('categoria', e.target.value)}
            className="input-morae-box"
          >
            {CATEGORIAS_RECETA.filter(c => c !== 'Todos').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="eyebrow-morae block mb-2">Presentación</label>
          <select
            value={form.tipoPresentacion} onChange={e => onFormChange('tipoPresentacion', e.target.value)}
            className="input-morae-box"
          >
            {PRESENTACIONES.map(p => <option key={p.value} value={p.value}>{p.svg} {p.label}</option>)}
          </select>
        </div>
      </div>

      {/* Cantidad base */}
      <div>
        <label className="eyebrow-morae block mb-2">Cantidad base (unidades a producir)</label>
        <input
          type="number" min="1" step="1" disabled={modoEdicion}
          value={form.cantidadBase} onChange={e => onFormChange('cantidadBase', e.target.value)}
          onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
          placeholder="Ej. 12"
          className="input-morae-box"
        />

        {modoEdicion && (
          <div className="space-y-2 mt-4">
            <div className="flex items-center justify-between">
              <label className="eyebrow-morae block">Preparación</label>
              <button
                type="button"
                onClick={onSolicitarSugerenciaIA}
                disabled={sugiriendoIA}
                className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ color: 'var(--morae-terracota)', border: '1px solid var(--morae-border)' }}
              >
                <Sparkles size={12} strokeWidth={1.8} />
                {sugiriendoIA ? 'Generando...' : 'Sugerir con IA'}
              </button>
            </div>
            <textarea
              rows={8}
              value={form.preparacion}
              onChange={e => onFormChange('preparacion', e.target.value)}
              placeholder={'1. Prepara los ingredientes...\n2. Mezcla...\n3. Refrigera por 4 horas...'}
              className="input-morae-box resize-none leading-relaxed"
            />
            <p className="text-right text-xs" style={{ color: 'var(--morae-text-soft)' }}>
              {form.preparacion.length} caracteres
            </p>
          </div>
        )}
      </div>

      {/* Modal de recorte — z-[60], responsabilidad local de esta etapa */}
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
/* [END OF MODIFICATION]: EtapaInformacion.jsx — cinta de íconos duplicada
   eliminada; ahora consume el componente compartido. Hereda de forma limpia 
   la navegación por flechas y aria-label del ítem anterior. */