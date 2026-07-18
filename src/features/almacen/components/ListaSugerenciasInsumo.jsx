/* [FILE]: src/features/almacen/components/ListaSugerenciasInsumo.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo componente para DT-AUTOCOMPLETE-INSUMOS
*/
/**
 * @module almacen/components/ListaSugerenciasInsumo
 * @description Lista en vivo de insumos cuyo nombre contiene el texto
 * escrito. Distinto de BannerAntiTypo (que alerta de un typo casi
 * idéntico) — esto ayuda a descubrir variantes relacionadas mientras
 * se escribe. Al hacer clic, abre ese insumo en modo edición.
 *
 * @param {object}   props
 * @param {Array}    props.sugerencias  - insumos filtrados (máx. mostrado: 5)
 * @param {Function} props.onSeleccionar - (insumo) => void
 */
export function ListaSugerenciasInsumo({ sugerencias, onSeleccionar }) {
  if (!sugerencias || sugerencias.length === 0) return null;

  return (
    <div
      className="mt-2 rounded-md overflow-hidden"
      style={{ border: '1px solid var(--morae-border-soft)' }}
    >
      <p
        className="px-3 py-1.5 text-xs"
        style={{ backgroundColor: 'var(--morae-ivory)', color: 'var(--morae-text-muted)' }}
      >
        Insumos relacionados — clic para editar:
      </p>
      {sugerencias.slice(0, 5).map(ins => (
        <button
          key={ins.id}
          type="button"
          onClick={() => onSeleccionar(ins)}
          className="w-full flex items-center gap-2 px-3 py-2 text-left transition-colors"
          style={{ borderTop: '1px solid var(--morae-border-soft)' }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--morae-champagne)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <span className="text-base">{ins.icono || '🍮'}</span>
          <span className="text-xs font-medium" style={{ color: 'var(--morae-espresso)' }}>
            {ins.nombre}
          </span>
          <span className="text-xs ml-auto" style={{ color: 'var(--morae-text-muted)' }}>
            {ins.cantidad_comprada} {ins.unidad_medida}
          </span>
        </button>
      ))}
    </div>
  );
}
/* [END OF MODIFICATION]: ListaSugerenciasInsumo — nuevo componente, búsqueda en vivo */