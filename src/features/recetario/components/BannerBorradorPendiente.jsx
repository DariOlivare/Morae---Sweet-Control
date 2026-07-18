/* [FILE]: src/features/recetario/components/BannerBorradorPendiente.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de Recetas.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Banner condicional de borrador pendiente — solo
 *    visible cuando existe un borrador en sessionStorage y el drawer
 *    del wizard no está abierto. Bloque autocontenido, sin estado propio.
 * ------------------------------------------------------------
 */
export function BannerBorradorPendiente({ borrador, onDescartar, onContinuar }) {
  if (!borrador) return null;

  return (
    <div className="px-6 sm:px-10 lg:px-14 mb-6">
      <div
        className="flex items-center justify-between gap-4 p-4 rounded-md morae-enter"
        style={{ backgroundColor: 'var(--morae-warning-bg)', border: '1px solid var(--morae-warning-border)' }}
      >
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--morae-warning-text)' }}>
            Tienes una receta pendiente por terminar
          </p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--morae-warning-text)', opacity: 0.8 }}>
            &ldquo;{borrador.nombre || 'Sin nombre aún'}&rdquo; — Etapa {borrador._etapa || 1} de 4
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button" onClick={onDescartar}
            className="text-xs font-medium px-3 py-1.5 rounded transition-colors"
            style={{ border: '1px solid var(--morae-warning-border)', color: 'var(--morae-warning-text)' }}
          >
            Descartar
          </button>
          <button
            type="button" onClick={onContinuar}
            className="text-xs font-medium px-3 py-1.5 rounded transition-colors"
            style={{ backgroundColor: 'var(--morae-warning-text)', color: 'white' }}
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: BannerBorradorPendiente.jsx — extraído sin cambios de comportamiento. */