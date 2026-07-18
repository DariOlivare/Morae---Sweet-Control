/* [FILE]: src/components/Layout/DashboardLayout.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-MODULARIZACIÓN 2ª ronda: 549 → orquestador delgado + 5 archivos nuevos
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Refactor estructural — DashboardLayout.jsx pasó de
 *    549 líneas a este orquestador. MoraeIsotipo/MoraeLogo viven en
 *    MoraeBrand.jsx, FondoAmbiental en su propio archivo, MENU_ITEMS/
 *    ROL_LABELS en constants.js, y NavItem/UserSection —que antes eran
 *    funciones internas cerrando sobre estado por closure— pasan a
 *    componentes propios con props explícitas (isActive/onSelect y
 *    confirmLogout/setConfirmLogout/onLogout respectivamente). El
 *    orquestador conserva: los 3 useState, el useEffect de resize,
 *    handleModuleChange, y el JSX de estructura (overlay móvil, aside
 *    desktop, drawer móvil, header móvil, <main>). Cero cambios de
 *    comportamiento observable — mismo criterio ya aplicado en
 *    Produccion.jsx/Insumos.jsx/Recetas.jsx en rondas anteriores.
 * ------------------------------------------------------------
 */
import { useState, useEffect } from 'react';
import { useInactividad } from '@/features/auth';
import PropTypes from 'prop-types';
import { ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';
import { MoraeIsotipo, MoraeLogo } from './MoraeBrand';
import { FondoAmbiental } from './FondoAmbiental';
import { NavItem } from './NavItem';
import { UserSection } from './UserSection';
import { MENU_ITEMS } from './constants';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export default function DashboardLayout({
  children,
  currentModule,
  setCurrentModule,
  onLogout,
  userRole = 'visor',
  userName = 'Operador',
}) {
  useInactividad();

  const [isMobileMenuOpen,   setIsMobileMenuOpen]   = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [confirmLogout,      setConfirmLogout]      = useState(false);
  const { containerRef: mobileMenuRef, titleId: mobileMenuTitleId } =
    useModalAccesible(isMobileMenuOpen, () => setIsMobileMenuOpen(false));

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleModuleChange = (id) => {
    setCurrentModule(id);
    setConfirmLogout(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <div
      className="min-h-screen lg:flex antialiased relative"
      style={{ color: 'var(--morae-text-primary)' }}
    >
      <FondoAmbiental />

      {/* ── Overlay móvil ────────────────────────────────── */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 lg:hidden backdrop-blur-sm"
          style={{ backgroundColor: 'rgba(42,27,20,0.25)' }}
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── SIDEBAR DESKTOP ──────────────────────────────── */}
      <aside
        className="hidden lg:flex fixed inset-y-0 left-0 z-40 flex-col border-r transition-[width] duration-300"
        style={{
          width:           isSidebarCollapsed ? 80 : 264,
          backgroundColor: 'var(--morae-bg)',
          borderColor:     'var(--morae-border-soft)',
        }}
      >
        <div
          className="flex items-center px-5 border-b"
          style={{
            height:      112,
            borderColor: 'var(--morae-border-soft)',
            justifyContent: isSidebarCollapsed ? 'center' : 'space-between',
          }}
        >
          {isSidebarCollapsed ? (
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed(false)}
              aria-label="Expandir navegación"
              className="flex flex-col items-center gap-1.5 group"
              title="Expandir navegación"
            >
              <MoraeIsotipo size={32} />
              <span
                className="flex items-center justify-center rounded-full transition-all duration-200 group-hover:scale-110"
                style={{
                  width:           20,
                  height:          20,
                  backgroundColor: 'var(--morae-secondary)',
                  color:           'var(--morae-terracota)',
                  opacity:         0.75,
                }}
              >
                <ChevronRight size={12} strokeWidth={2} />
              </span>
            </button>
          ) : (
            <>
              <MoraeLogo />
              <button
                type="button"
                onClick={() => setIsSidebarCollapsed(true)}
                aria-label="Contraer navegación"
                className="btn-morae-ghost p-2 shrink-0"
                style={{ color: 'var(--morae-text-muted)' }}
              >
                <ChevronLeft size={16} strokeWidth={1.6} />
              </button>
            </>
          )}
        </div>

        <nav
          className="flex-1 flex flex-col gap-0.5 px-4 pt-5 overflow-y-auto no-scrollbar"
          aria-label="Navegación principal"
        >
          {MENU_ITEMS.map(item => (
            <NavItem
              key={item.id}
              item={item}
              collapsed={isSidebarCollapsed}
              isActive={currentModule === item.id}
              onSelect={handleModuleChange}
            />
          ))}
        </nav>

        <div className="px-4">
          <UserSection
            collapsed={isSidebarCollapsed}
            userName={userName}
            userRole={userRole}
            confirmLogout={confirmLogout}
            setConfirmLogout={setConfirmLogout}
            onLogout={onLogout}
          />
        </div>
      </aside>

      {/* ── SIDEBAR MÓVIL (drawer) ────────────────────────── */}
      <div
        ref={mobileMenuRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={mobileMenuTitleId}
        className="lg:hidden fixed inset-y-0 left-0 z-50 w-72 flex flex-col border-r transition-transform duration-300"
        style={{
          backgroundColor: 'var(--morae-bg)',
          borderColor:     'var(--morae-border-soft)',
          transform:       isMobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
        }}
      >
        <div
          className="flex items-center justify-between px-5 border-b"
          style={{ height: 72, borderColor: 'var(--morae-border-soft)' }}
        >
          <span id={mobileMenuTitleId}>
            <MoraeLogo />
          </span>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Cerrar menú"
            className="btn-morae-ghost p-2"
          >
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>

        <nav
          className="flex-1 flex flex-col gap-0.5 px-4 pt-5 overflow-y-auto no-scrollbar"
          aria-label="Navegación móvil"
        >
          {MENU_ITEMS.map(item => (
            <NavItem
              key={item.id}
              item={item}
              collapsed={false}
              isActive={currentModule === item.id}
              onSelect={handleModuleChange}
            />
          ))}
        </nav>

        <div className="px-4">
          <UserSection
            collapsed={false}
            userName={userName}
            userRole={userRole}
            confirmLogout={confirmLogout}
            setConfirmLogout={setConfirmLogout}
            onLogout={onLogout}
          />
        </div>
      </div>

      {/* ── CONTENIDO PRINCIPAL ──────────────────────────── */}
      <div
        className="flex-1 flex flex-col min-w-0"
        style={{
          marginLeft: isSidebarCollapsed ? 80 : 264,
          transition: 'margin-left 300ms',
        }}
      >
        <header
          className="lg:hidden flex items-center gap-3 px-5 sticky top-0 z-20 border-b"
          style={{
            height:          56,
            backgroundColor: 'var(--morae-bg)',
            borderColor:     'var(--morae-border-soft)',
          }}
        >
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Abrir menú"
            className="btn-morae-ghost p-2"
          >
            <Menu size={18} strokeWidth={1.6} />
          </button>
          <span
            className="font-serif italic text-lg"
            style={{ color: 'var(--morae-vino)' }}
          >
            Morae
          </span>
        </header>

        <main className="flex-1 min-w-0 relative" style={{ zIndex: 1 }}>
          {children}
        </main>
      </div>

    </div>
  );
}

DashboardLayout.propTypes = {
  children:         PropTypes.node.isRequired,
  currentModule:    PropTypes.string.isRequired,
  setCurrentModule: PropTypes.func.isRequired,
  onLogout:         PropTypes.func.isRequired,
  userRole:         PropTypes.string,
  userName:         PropTypes.string,
};
/* [END OF MODIFICATION]: DashboardLayout.jsx v5 — 549 → ~200 líneas.
   MoraeBrand.jsx, FondoAmbiental.jsx, NavItem.jsx, UserSection.jsx y
   constants.js extraídos a src/components/Layout/. Cero cambios de
   comportamiento observable, mismo contrato de props hacia App.jsx. */