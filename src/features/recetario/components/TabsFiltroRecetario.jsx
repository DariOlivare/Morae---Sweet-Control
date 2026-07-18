/* [FILE]: src/features/recetario/components/TabsFiltroRecetario.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de Recetas.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Tabs de categoría con underline animado. Mismo
 *    patrón visual que TabsFiltroAlmacen.jsx (almacen/), pero MÁS
 *    SIMPLE — aquí no hay tabs especiales condicionales (Agotados/
 *    Revisar), solo CATEGORIAS_RECETA. Se mantiene como componente
 *    propio en vez de forzar una unificación cross-feature con
 *    TabsFiltroAlmacen: mismo criterio ya aplicado con CintaIconos.jsx
 *    en sesión anterior — la unificación queda pendiente de aprobación
 *    aparte, no se hace en este cambio de alcance acotado a Recetas.jsx.
 * ------------------------------------------------------------
 */
import { CATEGORIAS_RECETA } from '../constants';

export function TabsFiltroRecetario({ catFiltro, onSeleccionar, hoveredTab, onHoverTab }) {
  return (
    <section className="morae-enter morae-enter-delay-2 px-6 sm:px-10 lg:px-14 mb-8">
      <div
        className="flex gap-7 overflow-x-auto no-scrollbar pb-px"
        style={{ borderBottom: '1px solid var(--morae-border)' }}
        role="tablist"
      >
        {CATEGORIAS_RECETA.map(cat => {
          const activa    = catFiltro === cat;
          const isHovered = hoveredTab === cat;

          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activa}
              onClick={() => onSeleccionar(cat)}
              onMouseEnter={() => onHoverTab(cat)}
              onMouseLeave={() => onHoverTab(null)}
              className="relative shrink-0 pb-4 transition-colors duration-200"
              style={{
                fontSize:      11,
                fontWeight:    500,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color:         activa || isHovered
                  ? 'var(--morae-espresso)'
                  : 'var(--morae-text-muted)',
              }}
            >
              {cat}
              <span
                className="absolute left-0 right-0 transition-all duration-300"
                style={{
                  bottom:          -1,
                  height:          1,
                  backgroundColor: 'var(--morae-espresso)',
                  transform:       activa ? 'scaleX(1)' : isHovered ? 'scaleX(0.35)' : 'scaleX(0)',
                  opacity:         activa ? 1 : isHovered ? 0.4 : 0,
                  transformOrigin: 'left',
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
/* [END OF MODIFICATION]: TabsFiltroRecetario.jsx — extraído sin cambios de comportamiento. */