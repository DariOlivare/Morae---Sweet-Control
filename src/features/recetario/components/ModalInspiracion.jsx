/* [FILE]: src/features/recetario/components/ModalInspiracion.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — DT-16 "Inspiración", modal nuevo
*/
/**
 * @module recetario/components/ModalInspiracion
 * @description Modal del generador de ideas vía IA. Filtros opcionales
 * + cantidad configurable → tarjetas de resultado → "Usar como base"
 * pre-llena el wizard de creación (nombre/categoría/descripción).
 * Ingredientes sugeridos son solo referencia visual — no se inyectan
 * en el formulario (no están vinculados a insumos reales).
 */

import { Sparkles, X } from 'lucide-react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';
import {
  CATEGORIAS_RECETA,
  TEMPORADAS_INSPIRACION,
  DIFICULTADES_INSPIRACION,
  OCASIONES_INSPIRACION,
  CANTIDAD_IDEAS_MIN,
  CANTIDAD_IDEAS_MAX,
} from '../constants';

export function ModalInspiracion({
  isOpen, onClose,
  filtros, onFiltroChange,
  ideas, generando,
  onGenerar, onVerVistaPrevia,
}) {
  const { containerRef, titleId } = useModalAccesible(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.30)' }}
      onClick={onClose}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="card-morae w-full max-w-2xl morae-scale-up flex flex-col"
        style={{ maxHeight: '90vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-5 shrink-0"
          style={{ borderBottom: '1px solid var(--morae-border-soft)' }}
        >
          <div className="flex items-center gap-2">
            <Sparkles size={18} strokeWidth={1.8} style={{ color: 'var(--morae-terracota)' }} />
            <div>
              <p className="eyebrow-morae mb-0.5">Generador de ideas</p>
              <h2 id={titleId} className="font-serif text-xl" style={{ color: 'var(--morae-espresso)' }}>
                Inspiración
              </h2>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn-morae-ghost p-2" aria-label="Cerrar">
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* Cuerpo scrollable */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-6 space-y-5">

          {/* Filtros — todos predefinidos, SIN texto libre hacia la IA */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="eyebrow-morae block mb-2">Categoría</label>
              <select
                value={filtros.categoria}
                onChange={e => onFiltroChange('categoria', e.target.value)}
                className="input-morae-box"
              >
                {CATEGORIAS_RECETA.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="eyebrow-morae block mb-2">Temporada</label>
              <select
                value={filtros.temporada}
                onChange={e => onFiltroChange('temporada', e.target.value)}
                className="input-morae-box"
              >
                <option value="">Cualquiera</option>
                {TEMPORADAS_INSPIRACION.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="eyebrow-morae block mb-2">Dificultad</label>
              <select
                value={filtros.dificultad}
                onChange={e => onFiltroChange('dificultad', e.target.value)}
                className="input-morae-box"
              >
                <option value="">Cualquiera</option>
                {DIFICULTADES_INSPIRACION.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="eyebrow-morae block mb-2">Ocasión</label>
              <select
                value={filtros.ocasion}
                onChange={e => onFiltroChange('ocasion', e.target.value)}
                className="input-morae-box"
              >
                <option value="">Cualquiera</option>
                {OCASIONES_INSPIRACION.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>

          {/* Cantidad + botón generar */}
          <div className="flex items-end gap-3">
            <div>
              <label className="eyebrow-morae block mb-2">Cantidad de ideas</label>
              <input
                type="number"
                min={CANTIDAD_IDEAS_MIN}
                max={CANTIDAD_IDEAS_MAX}
                value={filtros.cantidadIdeas}
                onChange={e => onFiltroChange('cantidadIdeas', e.target.value)}
                className="input-morae-box"
                style={{ width: 90 }}
              />
            </div>
            <button
              type="button"
              onClick={onGenerar}
              disabled={generando}
              className="btn-morae flex-1 justify-center"
            >
              {generando
                ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Generando ideas...</>
                : <><Sparkles size={14} strokeWidth={1.8} />Generar ideas</>
              }
            </button>
          </div>

          {/* Disclaimer de no-reproducibilidad */}
          <p className="text-xs text-center" style={{ color: 'var(--morae-text-soft)' }}>
            Cada generación es única — si vuelves a generar, no hay garantía de obtener las mismas ideas.
          </p>

          {/* Resultados — tarjetas resumidas, sin detalle de ingredientes aquí */}
          {ideas.length > 0 && (
            <div className="space-y-3 pt-2" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
              <p className="eyebrow-morae">{ideas.length} idea{ideas.length !== 1 ? 's' : ''} generada{ideas.length !== 1 ? 's' : ''}</p>
              {ideas.map((idea, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 p-4 rounded-md"
                  style={{ backgroundColor: 'var(--morae-ivory)', border: '1px solid var(--morae-border-soft)' }}
                >
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg truncate" style={{ color: 'var(--morae-espresso)' }}>{idea.nombre}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="badge-morae">{idea.categoria}</span>
                      <span className="data-label-morae">{idea.cantidad_base} unidades</span>
                    </div>
                    <p className="text-xs mt-1.5 line-clamp-2" style={{ color: 'var(--morae-text-muted)' }}>{idea.descripcion}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onVerVistaPrevia(idea)}
                    className="shrink-0 btn-morae text-xs"
                  >
                    Vista previa →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalInspiracion.jsx — sin campo de texto
   libre, tarjetas resumidas con botón "Vista previa" (el detalle
   completo, imagen y matching viven en ModalVistaPreviaIdea.jsx). */