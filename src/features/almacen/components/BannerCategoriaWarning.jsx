/* [FILE]: src/features/almacen/components/BannerCategoriaWarning.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoDrawer.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * @module almacen/components/BannerCategoriaWarning
 * @description Banner de alerta cuando el ícono seleccionado no coincide
 * con la categoría sugerida en ICONO_CATEGORIA_MAP. No bloquea el envío
 * del formulario — solo informa y ofrece corrección de un click.
 *
 * @param {object}   props
 * @param {boolean}  props._categoriaWarning  - flag calculado en useInsumoForm
 * @param {string}   props.icono
 * @param {string}   props.categoria
 * @param {string}   props.categoriaSugerida  - ICONO_CATEGORIA_MAP[icono]
 * @param {Function} props.onCorregir
 */
export function BannerCategoriaWarning({ _categoriaWarning, icono, categoria, categoriaSugerida, onCorregir }) {
  if (!_categoriaWarning) return null;

  return (
    <div
      className="flex items-start justify-between gap-3 p-4 rounded-md"
      style={{
        backgroundColor: 'var(--morae-warning-bg)',
        border:          '1px solid var(--morae-warning-border)',
      }}
    >
      <p className="text-xs" style={{ color: 'var(--morae-warning-text)' }}>
        {icono} suele clasificarse en{' '}
        <strong>{categoriaSugerida}</strong>, no en{' '}
        <strong>{categoria}</strong>.
      </p>
      <button
        type="button"
        onClick={onCorregir}
        className="shrink-0 text-xs font-semibold px-2 py-1 rounded transition-colors"
        style={{
          backgroundColor: 'var(--morae-warning-text)',
          color:           'white',
        }}
      >
        Corregir
      </button>
    </div>
  );
}
/* [END OF MODIFICATION]: BannerCategoriaWarning.jsx — extraído sin cambios de lógica */
