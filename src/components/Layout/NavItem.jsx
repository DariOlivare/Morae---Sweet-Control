/* [FILE]: src/components/Layout/NavItem.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de DashboardLayout.jsx (DT-MODULARIZACIÓN 2ª ronda), convertido de closure a props explícitas
*/
/**
 * @module components/Layout/NavItem
 * @description Botón de navegación del sidebar (desktop y móvil).
 * Antes vivía como función interna de DashboardLayout, cerrando sobre
 * `currentModule`/`handleModuleChange` por closure — se convierte a
 * props explícitas (`isActive`, `onSelect`) para ser reutilizable
 * fuera del componente padre, mismo criterio ya aplicado en
 * InsumoCard.jsx/LoteCard.jsx (props explícitas, no un hook completo
 * pasado como prop única).
 *
 * @param {object}   props
 * @param {object}   props.item      - { id, label, icon, isRoadmap }
 * @param {boolean}  props.collapsed
 * @param {boolean}  props.isActive
 * @param {Function} props.onSelect - (itemId) => void
 */
export function NavItem({ item, collapsed = false, isActive, onSelect }) {
  const Icon = item.icon;

  return (
    <button
      type="button"
      disabled={item.isRoadmap}
      onClick={() => !item.isRoadmap && onSelect(item.id)}
      title={collapsed ? item.label : undefined}
      aria-current={isActive ? 'page' : undefined}
      className="group w-full flex items-center gap-3 rounded-sm px-3 transition-all duration-150 active:scale-[0.97] active:translate-y-px"
      style={{
        height:          '44px',
        justifyContent:  collapsed ? 'center' : 'flex-start',
        backgroundColor: isActive
          ? 'var(--morae-secondary)'
          : 'transparent',
        color: isActive
          ? 'var(--morae-espresso)'
          : item.isRoadmap
          ? 'var(--morae-border-hover)'
          : 'var(--morae-text-muted)',
        cursor: item.isRoadmap ? 'not-allowed' : 'pointer',
        opacity: item.isRoadmap ? 0.45 : 1,
      }}
      onMouseEnter={e => {
        if (!isActive && !item.isRoadmap) {
          e.currentTarget.style.backgroundColor = 'rgba(237,217,211,0.55)';
          e.currentTarget.style.transform = 'scale(0.98)';
        }
      }}
      onMouseLeave={e => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = 'transparent';
          e.currentTarget.style.transform = 'scale(1)';
        }
      }}
    >
      <span
        className="grid shrink-0 place-items-center rounded-full transition-colors"
        style={{
          width:           20,
          height:          20,
          backgroundColor: isActive
            ? 'rgba(193,112,96,0.14)'
            : 'transparent',
          color: isActive
            ? 'var(--morae-terracota)'
            : 'inherit',
        }}
      >
        <Icon size={15} strokeWidth={1.6} />
      </span>

      {!collapsed && (
        <span className="truncate text-sm font-medium">{item.label}</span>
      )}

      {!collapsed && item.isRoadmap && (
        <span
          className="ml-auto text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded"
          style={{
            backgroundColor: 'rgba(42,27,20,0.06)',
            color:           'var(--morae-text-muted)',
          }}
        >
          Próx
        </span>
      )}
    </button>
  );
}
/* [END OF MODIFICATION]: NavItem.jsx — extraído como componente
   independiente. isActive/onSelect reemplazan el acceso por closure a
   currentModule/handleModuleChange del padre. Comportamiento visual
   idéntico. */