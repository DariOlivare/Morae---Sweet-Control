/* [FILE]: src/shared/components/TooltipMorae.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo componente compartido (DT-TOOLTIP-LABEL-BOTONES)
*/
/**
 * @module shared/components/TooltipMorae
 * @description Tooltip ligero con estilo Morae, vía CSS puro (sin
 * estado de React) — aparece rápido al hacer hover sobre el hijo.
 * Usa un "named group" de Tailwind (group/tooltip) para no chocar con
 * el group genérico que ya usan las cards padre (ej. InsumoCard.jsx
 * usa `group` a nivel de <article> para su propio hover de imagen).
 *
 * El `title` nativo del botón hijo NO debe quitarse — sigue siendo la
 * fuente accesible real para lectores de pantalla; este tooltip es
 * puramente visual/decorativo, encima de esa base.
 *
 * @param {object}        props
 * @param {string}        props.texto    - texto del tooltip
 * @param {React.ReactNode} props.children - el botón/ícono que envuelve
 * @param {'top'|'bottom'} [props.posicion='top']
 */
export function TooltipMorae({ texto, children, posicion = 'top' }) {
  const offsetClase = posicion === 'top' ? '-top-8' : 'top-full mt-2';

  return (
    <span className="relative inline-flex group/tooltip">
      {children}
      <span
        className={`absolute ${offsetClase} left-1/2 -translate-x-1/2 px-2 py-1 rounded text-[10px]
                    font-medium whitespace-nowrap opacity-0 group-hover/tooltip:opacity-100
                    transition-opacity duration-150 pointer-events-none z-20`}
        style={{ backgroundColor: 'var(--morae-vino)', color: 'var(--morae-champagne)' }}
        role="tooltip"
      >
        {texto}
      </span>
    </span>
  );
}
/* [END OF MODIFICATION]: TooltipMorae — nuevo componente compartido,
   reutilizable en cualquier botón-ícono del proyecto, no solo en
   InsumoCard.jsx. CSS puro, sin re-render adicional. */
