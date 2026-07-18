/* [FILE]: src/features/almacen/components/TabsFiltroAlmacen.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de Insumos.jsx (DT-MODULARIZACIÓN), normaliza 3 bloques casi duplicados en un solo render
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: El original repetía el mismo patrón de pill+underline
 *    3 veces (categorías normales, Agotados, Por revisar) con solo el
 *    color y la condición de visibilidad variando. Se normalizó a un
 *    array de configuración + un único bloque de render — reduce
 *    duplicación real, NO solo mueve el problema de archivo. El
 *    resultado visual es idéntico: mismos colores, mismo comportamiento
 *    de hover/underline animado, mismas condiciones de aparición.
 * ------------------------------------------------------------
 */
import { CATEGORIAS } from '../constants';

export function TabsFiltroAlmacen({
  categoriaSeleccionada, onSeleccionar,
  totalAgotados, totalAlertas,
  hoveredTab, onHoverTab,
}) {
  // Tabs especiales — condicionales, con su propio color de acento.
  const tabsEspeciales = [
    {
      value: '__AGOTADOS__',
      label: `Agotados · ${totalAgotados}`,
      visible: totalAgotados > 0,
      color: 'var(--morae-error-text)',
    },
    {
      value: '__REVISAR__',
      label: `Por revisar · ${totalAlertas}`,
      visible: totalAlertas > 0,
      color: 'var(--morae-terracota)',
    },
  ];

  const renderTab = ({ value, label, color = 'var(--morae-espresso)', extraMargin = false }) => {
    const activa     = categoriaSeleccionada === value;
    const isHovered  = hoveredTab === value;
    const colorTexto = activa || isHovered ? color : 'var(--morae-text-muted)';

    return (
      <button
        key={value}
        type="button"
        role="tab"
        aria-selected={activa}
        onClick={() => onSeleccionar(activa && value.startsWith('__') ? 'Todos' : value)}
        onMouseEnter={() => onHoverTab(value)}
        onMouseLeave={() => onHoverTab(null)}
        className={`relative shrink-0 pb-4 transition-colors duration-200${extraMargin ? ' ml-2' : ''}`}
        style={{
          fontSize:      11,
          fontWeight:    500,
          textTransform: 'uppercase',
          letterSpacing: '0.14em',
          color:         color === 'var(--morae-espresso)' ? colorTexto : (activa || isHovered ? color : 'var(--morae-text-muted)'),
        }}
      >
        {label}
        <span
          className="absolute left-0 right-0 transition-all duration-300"
          style={{
            bottom:          -1,
            height:          1,
            backgroundColor: color,
            transform:       activa ? 'scaleX(1)' : isHovered ? 'scaleX(0.35)' : 'scaleX(0)',
            opacity:         activa ? 1 : isHovered ? 0.4 : 0,
            transformOrigin: 'left',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </button>
    );
  };

  return (
    <section className="morae-enter morae-enter-delay-2 px-6 sm:px-10 lg:px-14">
      <div
        className="flex gap-7 overflow-x-auto no-scrollbar pb-px"
        style={{ borderBottom: '1px solid var(--morae-border)' }}
        role="tablist"
      >
        {CATEGORIAS.map(cat => renderTab({ value: cat, label: cat }))}

        {tabsEspeciales
          .filter(t => t.visible)
          .map(t => renderTab({ value: t.value, label: t.label, color: t.color, extraMargin: true }))}
      </div>
    </section>
  );
}
/* [END OF MODIFICATION]: TabsFiltroAlmacen.jsx — 3 bloques casi
   duplicados (~150 líneas) normalizados a un único renderTab()
   parametrizado. Comportamiento visual idéntico al original: mismos
   colores por tab, mismo underline animado, mismas condiciones de
   aparición para Agotados/Revisar. Click en un tab especial ya activo
   vuelve a 'Todos' — mismo comportamiento toggle del original. */