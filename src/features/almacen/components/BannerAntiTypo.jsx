/* [FILE]: src/features/almacen/components/BannerAntiTypo.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoDrawer.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * @module almacen/components/BannerAntiTypo
 * @description Banner de alerta cuando useInsumoForm detecta similitud
 * Levenshtein alta con un insumo existente (posible typo/duplicado).
 * Componente puro — toda la lógica de detección vive en useInsumoForm.
 *
 * @param {object}   props
 * @param {{nombre: string, score: number}|null} props.typoSugerencia
 * @param {Function} props.onDismiss
 */
export function BannerAntiTypo({ typoSugerencia, onDismiss }) {
  if (!typoSugerencia) return null;

  return (
    <div
      className="flex items-start justify-between gap-3 p-4 rounded-md"
      style={{
        backgroundColor: 'rgba(193,112,96,0.08)',
        border:          '1px solid var(--morae-border)',
      }}
    >
      <div>
        <p className="text-xs font-semibold" style={{ color: 'var(--morae-espresso)' }}>
          ¿Te referías a{' '}
          <span className="underline">{typoSugerencia.nombre}</span>?
        </p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--morae-text-muted)' }}>
          {typoSugerencia.score}% similitud — verifica que no sea un duplicado.
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="text-lg leading-none shrink-0"
        style={{ color: 'var(--morae-text-muted)' }}
      >
        ×
      </button>
    </div>
  );
}
/* [END OF MODIFICATION]: BannerAntiTypo.jsx — extraído sin cambios de lógica */
