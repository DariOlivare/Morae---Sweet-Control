/* [FILE]: src/components/Layout/UserSection.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de DashboardLayout.jsx (DT-MODULARIZACIÓN 2ª ronda), convertido de closure a props explícitas
*/
/**
 * @module components/Layout/UserSection
 * @description Bloque de usuario en el pie del sidebar — avatar,
 * nombre/rol, y flujo de confirmación de logout inline (2 pasos:
 * click en "Salir" → confirmación → logout real). Antes vivía como
 * función interna de DashboardLayout cerrando sobre `confirmLogout`/
 * `setConfirmLogout`/`onLogout`; se convierte a props explícitas.
 *
 * @param {object}   props
 * @param {boolean}  props.collapsed
 * @param {string}   props.userName
 * @param {string}   props.userRole
 * @param {boolean}  props.confirmLogout
 * @param {Function} props.setConfirmLogout
 * @param {Function} props.onLogout
 */
import { LogOut } from 'lucide-react';
import { ROL_LABELS } from './constants';

export function UserSection({
  collapsed = false,
  userName = 'Operador',
  userRole = 'visor',
  confirmLogout,
  setConfirmLogout,
  onLogout,
}) {
  const initial  = (userName || 'O').charAt(0).toUpperCase();
  const rolLabel = ROL_LABELS[userRole] || userRole;

  return (
    <div
      className="border-t pt-4 pb-2 flex flex-col gap-1"
      style={{ borderColor: 'var(--morae-border-soft)' }}
    >
      <div
        className="flex items-center gap-3 px-3 py-2"
        style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
      >
        <div
          className="grid shrink-0 place-items-center rounded-full font-serif text-sm"
          style={{
            width:           36,
            height:          36,
            backgroundColor: 'var(--morae-secondary)',
            color:           'var(--morae-terracota)',
          }}
        >
          {initial}
        </div>
        {!collapsed && (
          <div className="min-w-0 flex flex-col">
            <span
              className="truncate text-xs font-medium"
              style={{ color: 'var(--morae-espresso)' }}
            >
              {userName}
            </span>
            <span
              className="text-[10px] uppercase tracking-widest"
              style={{ color: 'var(--morae-text-muted)' }}
            >
              {rolLabel}
            </span>
          </div>
        )}
      </div>

      {confirmLogout && !collapsed ? (
        <div
          className="mx-3 p-3 rounded-md flex flex-col gap-2"
          style={{
            backgroundColor: 'rgba(42,27,20,0.04)',
            border:          '1px solid var(--morae-border-soft)',
          }}
        >
          <p
            className="text-[10px] text-center font-semibold uppercase tracking-wide"
            style={{ color: 'var(--morae-espresso)' }}
          >
            ¿Cerrar sesión?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmLogout(false)}
              className="flex-1 py-1.5 rounded text-[10px] font-medium transition-colors"
              style={{
                border:          '1px solid var(--morae-border)',
                color:           'var(--morae-text-muted)',
                backgroundColor: 'transparent',
              }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="flex-1 py-1.5 rounded text-[10px] font-medium transition-colors"
              style={{
                backgroundColor: 'var(--morae-vino)',
                color:           'white',
              }}
            >
              Salir
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => collapsed ? onLogout() : setConfirmLogout(true)}
          title={collapsed ? 'Salir' : undefined}
          aria-label="Salir"
          className="w-full flex items-center gap-3 rounded-sm px-3 transition-all duration-150 active:scale-[0.97]"
          style={{
            height:          44,
            justifyContent:  collapsed ? 'center' : 'flex-start',
            color:           'var(--morae-text-muted)',
            backgroundColor: 'transparent',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.backgroundColor = 'rgba(237,217,211,0.55)';
            e.currentTarget.style.transform = 'scale(0.98)';
            e.currentTarget.style.color = 'var(--morae-espresso)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.color = 'var(--morae-text-muted)';
          }}
        >
          <span
            className="grid shrink-0 place-items-center rounded-full"
            style={{ width: 20, height: 20 }}
          >
            <LogOut size={15} strokeWidth={1.6} />
          </span>
          {!collapsed && <span className="text-sm font-medium">Salir</span>}
        </button>
      )}
    </div>
  );
}
/* [END OF MODIFICATION]: UserSection.jsx — extraído como componente
   independiente. confirmLogout/setConfirmLogout/onLogout reemplazan el
   acceso por closure del padre. Comportamiento idéntico, incluyendo el
   caso collapsed (logout directo sin confirmación inline). */