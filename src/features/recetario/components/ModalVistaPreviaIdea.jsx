/* [FILE]: src/features/recetario/components/ModalVistaPreviaIdea.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX + SecurityReview — DT-16 Etapa C, componente nuevo
*/
/**
 * @module recetario/components/ModalVistaPreviaIdea
 * @description Vista previa completa de una idea generada por IA:
 * imagen (bajo demanda), ingredientes con badge de coincidencia real
 * contra el almacén, selector de cantidad (escala proporcionalmente),
 * preparación completa, y botón Exportar — deshabilitado si NINGÚN
 * ingrediente coincide con insumos reales (gating de negocio).
 * z-[70]: por encima de ModalInspiracion (z-50), igual que el patrón
 * ya usado por ModalNombrarVariante sobre WizardDrawer.
 */
import { X, Check, XCircle, Download } from 'lucide-react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';
import { useVistaPreviaIdea } from '../hooks/useVistaPreviaIdea';

// ── Función de descarga — mismo patrón simple que pdfService.js (Blob + <a> temporal) ──
const descargarImagen = (dataUrl, nombreReceta) => {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `${nombreReceta.replace(/[^a-zA-Z0-9-_\s]/g, '').trim()}.jpg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

export function ModalVistaPreviaIdea({ idea, onCerrar, onExportar }) {
  const {
    cantidadDeseada, setCantidadDeseada,
    imagenUrl, cargandoImagen,
    ingredientesEscalados, cargandoMatching,
    matchedCount, puedeExportar,
  } = useVistaPreviaIdea(idea);

  const { containerRef, titleId } = useModalAccesible(!!idea, onCerrar);
  if (!idea) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.35)' }}
      onClick={onCerrar}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="card-morae w-full max-w-2xl morae-scale-up flex flex-col"
        style={{ maxHeight: '92vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-5 shrink-0"
          style={{ borderBottom: '1px solid var(--morae-border-soft)' }}
        >
          <div>
            <p className="eyebrow-morae mb-1">Vista previa de idea</p>
            <h2 id={titleId} className="font-serif text-xl" style={{ color: 'var(--morae-espresso)' }}>
              {idea.nombre}
            </h2>
          </div>
          <button type="button" onClick={onCerrar} className="btn-morae-ghost p-2" aria-label="Cerrar">
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* Cuerpo scrollable */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-6 space-y-5">

          {/* Imagen de presentación */}
          <div
            className="relative w-full rounded-md overflow-hidden flex items-center justify-center mx-auto"
            style={{ aspectRatio: '1/1', maxWidth: 320, backgroundColor: 'var(--morae-ivory)' }}
          >
            {cargandoImagen ? (
              <div className="flex flex-col items-center gap-2">
                <span className="w-6 h-6 border-2 border-[var(--morae-terracota)]/30 border-t-[var(--morae-terracota)] rounded-full animate-spin" />
                <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>Generando imagen...</p>
              </div>
            ) : imagenUrl ? (
              <>
                <img src={imagenUrl} alt={idea.nombre} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => descargarImagen(imagenUrl, idea.nombre)}
                  title="Descargar imagen"
                  className="absolute bottom-2 right-2 flex items-center justify-center rounded-full transition-transform hover:scale-110"
                  style={{ width: 32, height: 32, backgroundColor: 'rgba(42,27,20,0.55)', backdropFilter: 'blur(2px)', color: 'white' }}
                >
                  <Download size={14} strokeWidth={1.8} />
                </button>
              </>
            ) : (
              <span className="text-4xl opacity-40">🍰</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="badge-morae">{idea.categoria}</span>
          </div>
          <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>{idea.descripcion}</p>

          {/* Cantidad deseada — escala los ingredientes */}
          <div>
            <label className="eyebrow-morae block mb-2">
              Cantidad a producir <span className="normal-case font-normal tracking-normal" style={{ color: 'var(--morae-text-muted)' }}>(base sugerida: {idea.cantidad_base})</span>
            </label>
            <input
              type="number"
              min={1}
              value={cantidadDeseada}
              onChange={e => setCantidadDeseada(Math.max(1, Number(e.target.value) || 1))}
              className="input-morae-box"
              style={{ width: 120 }}
            />
          </div>

          {/* Ingredientes con badge de coincidencia real */}
          <div>
            <p className="eyebrow-morae mb-2">
              Ingredientes
              {!cargandoMatching && (
                <span className="normal-case font-normal tracking-normal ml-1" style={{ color: 'var(--morae-text-muted)' }}>
                  — {matchedCount} de {ingredientesEscalados.length} en tu almacén
                </span>
              )}
            </p>
            {cargandoMatching ? (
              <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>Verificando contra tu almacén...</p>
            ) : (
              <div className="space-y-1.5">
                {ingredientesEscalados.map((ing, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2 rounded-md text-xs"
                    style={{
                      backgroundColor: ing.match ? 'var(--morae-success-bg)' : 'var(--morae-error-bg)',
                      border: `1px solid ${ing.match ? 'var(--morae-success-border)' : 'var(--morae-error-border)'}`,
                    }}
                  >
                    <span className="flex items-center gap-1.5">
                      {ing.match ? <Check size={13} style={{ color: 'var(--morae-success-text)' }} /> : <XCircle size={13} style={{ color: 'var(--morae-error-text)' }} />}
                      <span style={{ color: 'var(--morae-espresso)' }}>{ing.nombre}</span>
                    </span>
                    <span style={{ color: 'var(--morae-text-muted)' }}>
                      {ing.cantidad_escalada} {ing.unidad_medida}
                      {ing.match && <span className="ml-1" style={{ color: 'var(--morae-success-text)' }}>· tienes</span>}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Preparación */}
          <div>
            <p className="eyebrow-morae mb-2">Preparación</p>
            <div
              className="p-3 rounded-md"
              style={{ backgroundColor: 'var(--morae-champagne)', border: '1px solid var(--morae-border-soft)' }}
            >
              <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: 'var(--morae-text-muted)' }}>
                {idea.preparacion}
              </p>
            </div>
          </div>

          {!puedeExportar && !cargandoMatching && (
            <p className="text-xs text-center p-2 rounded-md" style={{ backgroundColor: 'var(--morae-error-bg)', color: 'var(--morae-error-text)' }}>
              Ninguno de los ingredientes coincide con tu almacén — no es posible exportar esta idea todavía.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 shrink-0" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
          <button type="button" onClick={onCerrar} className="btn-morae-ghost flex-1 justify-center" style={{ border: '1px solid var(--morae-border)' }}>
            Cancelar
          </button>
          <button
            type="button"
            disabled={!puedeExportar}
            onClick={() => onExportar(idea, ingredientesEscalados, cantidadDeseada)}
            className="btn-morae flex-1 justify-center"
            style={{ opacity: puedeExportar ? 1 : 0.5 }}
          >
            Exportar a Recetas →
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalVistaPreviaIdea.jsx — nuevo componente.
   Botón Exportar deshabilitado (opacity 0.5, disabled real) si
   matchedCount === 0 — gating de negocio ya confirmado. */