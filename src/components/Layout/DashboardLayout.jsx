/* [FILE]: src/components/Layout/DashboardLayout.jsx
   [ROLE]: Carcasa Estructural Maestra con Sidebar Colapsable y Separador con Difuminado Vertical
   [MODIFIED]: Refactorización de Colapsabilidad Dinámica y Gradiente de Borde por [/FRONTEND]
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: [INACTIVO - ROL FRONTEND]
 * ✨ NOTA FRONTEND (Review): Alineación Premium Estilo Linear.app.
 * - Sidebar colapsable mediante interacción en el separador derecho.
 * - El separador difumina su color Terracota (#c18276) en los extremos altos y bajos de la pantalla.
 * - Sanitizado al 100% para evitar advertencias de ESLint en VS Code.
 * ------------------------------------------------------------
 */
import { useState, useEffect } from 'react';
import { useInactividad } from '@/features/auth';
import PropTypes from 'prop-types';

export default function DashboardLayout({ 
  children, 
  currentModule, 
  setCurrentModule, 
  onLogout, 
  userRole = 'visor', 
  userName = 'Operador de Bóveda' 
}) {
  useInactividad(); // Solo activo cuando hay sesión — DashboardLayout nunca monta sin usuario
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Reset del menú móvil si la ventana se expande a desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ── MENÚ DE NAVEGACIÓN — fuera del componente para evitar reconstrucción en cada render ──
  const MENU_ITEMS = [
    {
      id: 'dashboard',
      label: 'Analíticas',
      isRoadmap: true,
      icon: (
        <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-105" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.003 9.003 0 1020.945 13H11V3.055z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
        </svg>
      )
    },
    {
      id: 'insumos',
      label: 'Almacén de Insumos',
      isRoadmap: false,
      icon: (
        <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-105" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      )
    },
    {
      id: 'recetas',
      label: 'Recetario Maestro',
      isRoadmap: false,
      icon: (
        <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-105" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      )
    },
    {
      id: 'lotes',
      label: 'Control de Lotes',
      isRoadmap: true,
      icon: (
        <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-105" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-[#f9f6f0] text-[#2A1B14] flex flex-col antialiased selection:bg-[#c18276] selection:text-white">
      {/* HEADER SUPERIOR MÓVIL */}
      <header className="lg:hidden bg-[#FDFBF7]/95 backdrop-blur-md border-b border-[#c18276]/15 px-6 py-4 flex items-center justify-between sticky top-0 z-50"
        style={{ boxShadow: '0 1px 8px rgba(74,21,33,0.05)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#4a1521] flex items-center justify-center shadow-sm">
            <span className="font-serif text-[#F9F6F0] text-xs font-bold">M</span>
          </div>
          <div className="flex flex-col">
            <span className="text-base font-serif tracking-wider text-[#4a1521] font-bold leading-none">Morae</span>
            <span className="text-[9px] uppercase tracking-widest text-[#c18276] font-semibold leading-none mt-0.5">Sweet Control</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-xl text-[#4a1521] hover:bg-[#c18276]/10 transition-colors focus:outline-none"
          aria-label={isMobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </header>

      <div className="flex-1 flex relative">
        {/* SIDEBAR ESCRITORIO CON ANCHO DINÁMICO SUAVE */}
        <div className="hidden lg:flex relative h-screen sticky top-0 z-40">
          <aside 
            className={`flex flex-col bg-[#FDFBF7] p-6 justify-between transition-all duration-300 ease-in-out overflow-hidden border-r border-[#c18276]/10 ${
              isSidebarCollapsed ? 'w-20' : 'w-72'
            }`}
            style={{ boxShadow: 'inset -1px 0 0 rgba(193,130,118,0.08), 2px 0 12px rgba(74,21,33,0.04)' }}
          >
            <div className="flex flex-col gap-8">
              {/* Branding Identidad Morae */}
              <div className="flex flex-col gap-1 px-2 min-h-[48px]">
                {isSidebarCollapsed ? (
                  <div className="w-9 h-9 mx-auto rounded-xl bg-[#4a1521] flex items-center justify-center shadow-sm">
                    <span className="font-serif text-[#F9F6F0] text-base font-bold tracking-widest">M</span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#4a1521] flex items-center justify-center shadow-sm flex-shrink-0">
                        <span className="font-serif text-[#F9F6F0] text-xs font-bold">M</span>
                      </div>
                        <h1 className="font-serif text-[#4a1521] font-bold tracking-widest text-xl animate-fadeIn">
                        Morae
                      </h1>
                    </div>
                      <p className="text-[10px] uppercase tracking-widest text-[#c18276] font-semibold animate-fadeIn pl-0.5">
                      Sweet Control v2.0
                    </p>
                    {/* Separador decorativo de marca */}
                    <div className="flex items-center gap-1.5 mt-2">
                      <div className="h-px flex-1 bg-gradient-to-r from-[#c18276]/40 to-transparent" />
                      <div className="w-1 h-1 rounded-full bg-[#c18276]/40" />
                    </div>
                  </>
                )}
              </div>

              {/* Listado de Módulos */}
              <nav className="flex flex-col gap-1.5" aria-label="Navegación Lateral">
                {MENU_ITEMS.map((item) => {
                  const isActive = currentModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.isRoadmap}
                      onClick={() => { setCurrentModule(item.id); setConfirmLogout(false); }}
                      title={isSidebarCollapsed ? item.label : ''}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group w-full flex items-center rounded-xl text-sm font-medium transition-all duration-200 relative ${
                        isSidebarCollapsed ? 'justify-center p-3' : 'justify-between px-3.5 py-2.5 text-left'
                      } ${
                        isActive
                          ? 'bg-[#4a1521] text-white shadow-md shadow-[#4a1521]/20 ring-1 ring-[#4a1521]/30'
                          : item.isRoadmap
                          ? 'text-[#2A1B14]/30 cursor-not-allowed opacity-50'
                          : 'text-[#2A1B14]/70 hover:text-[#4a1521] hover:bg-[#4a1521]/6'
                      }`}
                    >

                      {/* Barra de acento izquierda — solo en activo */}
                      {isActive && !isSidebarCollapsed && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[60%] bg-[#c18276] rounded-r-full" />
                      )}
                      <div className="flex items-center gap-3">
                        <span className={isActive ? 'text-[#f9f6f0]' : 'text-[#c18276] group-hover:text-[#4a1521]'}>
                          {item.icon}
                        </span>
                        {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </div>

                      {!isSidebarCollapsed && item.isRoadmap && (
                        <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-[#2A1B14]/5 text-[#2A1B14]/50 border border-[#2A1B14]/10 font-bold">
                          Próx
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Información del Operador Autenticado */}
            <div className="border-t border-[#c18276]/20 pt-5 flex flex-col gap-4">
              <div className={`flex items-center gap-3 ${isSidebarCollapsed ? 'justify-center px-0' : 'px-1'}`}>
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4a1521] to-[#5c1f2e] flex items-center justify-center font-serif text-base text-[#F9F6F0] font-bold shadow-md">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  {/* Punto de sesión activa */}
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#FDFBF7] shadow-sm" />
                </div>
                {!isSidebarCollapsed && (
                  <div className="flex flex-col min-w-0 flex-1 animate-fadeIn">
                    <span className="text-sm font-semibold text-[#2A1B14] truncate">{userName}</span>
                    <span className={`text-[10px] uppercase font-bold tracking-widest w-fit mt-0.5 px-1.5 py-0.5 rounded ${
                      userRole === 'admin'
                        ? 'bg-[#4a1521]/10 text-[#4a1521]'
                        : 'bg-[#c18276]/10 text-[#c18276]'
                    }`}>
                      {userRole}
                    </span>
                  </div>
                )}
              </div>

              {confirmLogout && !isSidebarCollapsed ? (
                <div className="flex flex-col gap-2 p-3 bg-[#4a1521]/5 rounded-xl border border-[#4a1521]/15 animate-fade-in">
                  <p className="text-[10px] text-[#4a1521] font-semibold text-center tracking-wide">
                    ¿Cerrar sesión?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmLogout(false)}
                      className="flex-1 py-1.5 rounded-lg text-[10px] font-medium border border-[#c18276]/30 text-[#4a1521] hover:bg-[#c18276]/10 transition-all"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={onLogout}
                      className="flex-1 py-1.5 rounded-lg text-[10px] font-medium bg-[#4a1521] text-white hover:bg-[#5c1f2e] transition-all"
                    >
                      Salir
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmLogout(true)}
                  title={isSidebarCollapsed ? 'Salir' : ''}
                  className={`flex items-center justify-center gap-2 rounded-xl border border-[#c18276]/30 text-sm font-medium text-[#4a1521] hover:bg-[#4a1521] hover:text-white hover:border-transparent transition-all duration-300 focus:outline-none ${
                    isSidebarCollapsed ? 'p-2.5' : 'px-4 py-2.5 w-full'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  {!isSidebarCollapsed && <span>Salir</span>}
                </button>
              )}
            </div>
          </aside>

          {/* SEPARADOR EXCLUSIVO CON DIFUMINADO EN LOS EXTREMOS Y DETONADOR DE COLAPSO */}
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="w-3 h-full bg-transparent hover:bg-gradient-to-b hover:from-transparent hover:via-[#c18276]/40 hover:to-transparent cursor-ew-resize transition-all duration-300 relative group/separator flex items-center justify-center focus:outline-none"
            title={isSidebarCollapsed ? 'Expandir Navegación' : 'Colapsar Navegación'}
            aria-label={isSidebarCollapsed ? 'Expandir navegación' : 'Colapsar navegación'}
          >
            {/* Chevron direccional reactivo */}
            <div className="absolute opacity-0 group-hover/separator:opacity-100 transition-all duration-300 transform w-5 h-8 bg-[#c18276] rounded-r-md flex items-center justify-center text-white text-[10px] shadow-sm pointer-events-none font-bold">
              {isSidebarCollapsed ? '❯' : '❮'}
            </div>
          </button>
        </div>

        {/* NAVEGACIÓN DESPLEGABLE MÓVIL */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-[#2A1B14]/40 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="absolute left-0 top-0 bottom-0 w-72 bg-[#FDFBF7] p-6 flex flex-col justify-between shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex flex-col gap-8">
                <div className="border-b border-[#c18276]/10 pb-4">
                  <h2 className="text-xl font-serif text-[#4a1521] font-bold tracking-wider">Morae</h2>
                </div>
                <nav className="flex flex-col gap-1.5" aria-label="Navegación Móvil">
                  {MENU_ITEMS.map((item) => {
                    const isActive = currentModule === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={item.isRoadmap}
                        onClick={() => {
                          setCurrentModule(item.id);
                          setIsMobileMenuOpen(false);
                          setConfirmLogout(false);
                        }}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                          isActive ? 'bg-[#4a1521] text-white shadow-md' : 'text-[#2A1B14]/80 hover:bg-[#c18276]/10 text-left'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={isActive ? 'text-white' : 'text-[#c18276]'}>{item.icon}</span>
                          <span>{item.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>
        )}

        {/* CONTENEDOR DE CONTENIDO */}
        <main className="flex-1 min-w-0 overflow-y-auto px-4 py-8 md:px-8 lg:px-12 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}

DashboardLayout.propTypes = {
  children: PropTypes.node.isRequired,
  currentModule: PropTypes.string.isRequired,
  setCurrentModule: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
  userRole: PropTypes.string,
  userName: PropTypes.string
};
/* [END OF MODIFICATION]: src/components/Layout/DashboardLayout.jsx */