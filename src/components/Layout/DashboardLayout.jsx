/* [FILE]: src/components/Layout/DashboardLayout.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Corrección sintaxis oxc en Layout
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: [INACTIVO - ROL FRONTEND]
 * ✨ NOTA FRONTEND: Sidebar editorial Morae v4 con fondo ambiental orgánico.
 * - Inyección de FondoAmbiental (SVG con trazados sutiles en curvas de Bezier).
 * - Modificación en raíz (relative) y main layout (zIndex prioritario).
 * - Toda la lógica de inactividad, colapso y logout se preserva intacta.
 * ------------------------------------------------------------
 */
import { useState, useEffect } from 'react';
import { useInactividad } from '@/features/auth';
import PropTypes from 'prop-types';
import {
  Boxes,
  BookOpen,
  ChefHat,
  Truck,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

// ── Isotipo SVG (círculo + M estilizada + punto) ──────────────
function MoraeIsotipo({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="22 22 156 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle
        cx="100" cy="100" r="78"
        stroke="var(--morae-vino)" strokeWidth="1.4"
      />
      <path
        d="M 62 138 L 62 88 Q 62 66, 82 66 Q 100 66, 100 102
           Q 100 66, 118 66 Q 138 66, 138 88 L 138 138"
        stroke="var(--morae-vino)" strokeWidth="2.8"
        strokeLinecap="round" strokeLinejoin="round"
      />
      <circle cx="100" cy="56" r="2.2" fill="var(--morae-vino)" />
    </svg>
  );
}

// ── Logo completo (isotipo + nombre + tagline) ────────────────
function MoraeLogo() {
  return (
    <div className="flex items-center gap-3">
      <MoraeIsotipo size={36} />
      <div className="flex flex-col leading-none">
        <span
          className="font-serif italic text-2xl leading-none"
          style={{ color: 'var(--morae-vino)' }}
        >
          Morae
        </span>
        <span
          className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.22em]"
          style={{ color: 'var(--morae-text-muted)' }}
        >
          Sweet Control v2.0
        </span>
      </div>
    </div>
  );
}

// ── Fondo Ambiental Orgánico (Textura de Marca Premium) ───────
function FondoAmbiental() {
  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none select-none"
      style={{ zIndex: 0 }}
      viewBox="0 0 1920 1080" // 👁️ CLAVE 1: Forzar sistema de coordenadas responsivo
      preserveAspectRatio="xMidYMid slice" // Evita que las curvas se deformen al estirar la ventana
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dashFade1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C18276" stopOpacity="0" />
          <stop offset="35%" stopColor="#C18276" stopOpacity="0.25" /> {/* 👁️ CLAVE 2: Subimos de 0.06 a 0.25 */}
          <stop offset="100%" stopColor="#4A1521" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="dashFade2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4A1521" stopOpacity="0" />
          <stop offset="50%" stopColor="#C18276" stopOpacity="0.22" /> {/* 👁️ CLAVE 3: Subimos de 0.045 a 0.22 */}
          <stop offset="100%" stopColor="#4A1521" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Le damos un poco más de grosor a las líneas (1.6px y 1.2px) para darles cuerpo */}
      <path d="M -100,150 Q 400,40 500,520 T 1700,260" fill="none" stroke="url(#dashFade1)" strokeWidth="1.6" />
      <path d="M 300,1050 Q 1000,280 150,-180" fill="none" stroke="url(#dashFade2)" strokeWidth="1.2" />
    </svg>
  );
}

// ── Definición de módulos de navegación ──────────────────────
const MENU_ITEMS = [
  {
    id:        'insumos',
    label:     'Almacén de Insumos',
    icon:      Boxes,
    isRoadmap: false,
  },
  {
    id:        'recetas',
    label:     'Recetario Maestro',
    icon:      BookOpen,
    isRoadmap: false,
  },
  {
    id:        'produccion',
    label:     'Producción y Lotes',
    icon:      ChefHat,
    isRoadmap: false,
  },
  {
    id:        'proveedores',
    label:     'Proveedores',
    icon:      Truck,
    isRoadmap: true,
  },
];

// ── Diccionario de roles para visualización ─────────────────
const ROL_LABELS = {  
  admin:    'Administrador',  
  operador: 'Operador',  
  visor:    'Visor', 
};

// ── Componente principal ──────────────────────────────────────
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

  // Cierra menú móvil al pasar a desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cierra confirmación de logout al cambiar de módulo
  const handleModuleChange = (id) => {
    setCurrentModule(id);
    setConfirmLogout(false);
    setIsMobileMenuOpen(false);
  };

  // ── Nav item (reutilizable en desktop y móvil) ────────────
  function NavItem({ item, collapsed = false }) {
    const isActive = currentModule === item.id;
    const Icon     = item.icon;

    return (
      <button
        type="button"
        disabled={item.isRoadmap}
        onClick={() => !item.isRoadmap && handleModuleChange(item.id)}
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

  // ── User section ──────────────────────────────────────────
  function UserSection({ collapsed = false }) {
    const initial = (userName || 'O').charAt(0).toUpperCase();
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
            aria-label="Cerrar sesión"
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

  // ── RENDER ────────────────────────────────────────────────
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
                className="flex items-center justify-center rounded-full transition-all duration-200 group-hover:opacity-100 opacity-0"
                style={{
                  width:           20,
                  height:          20,
                  backgroundColor: 'var(--morae-secondary)',
                  color:           'var(--morae-terracota)',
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
            />
          ))}
        </nav>

        <div className="px-4">
          <UserSection collapsed={isSidebarCollapsed} />
        </div>
      </aside>

      {/* ── SIDEBAR MÓVIL (drawer) ────────────────────────── */}
      <div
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
          <MoraeLogo />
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
            <NavItem key={item.id} item={item} collapsed={false} />
          ))}
        </nav>

        <div className="px-4">
          <UserSection collapsed={false} />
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
        {/* Header móvil top bar */}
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

        {/* Página */}
        {/* El zIndex asegura que las vistas queden sobre los trazos vectoriales */}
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
/* [END OF MODIFICATION]: DashboardLayout v4.1 — Removido comentario interno inválido en div raíz */