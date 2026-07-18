/* [FILE]: src/App.jsx
   [ROLE_STATE]: Frontend Architect
   [SKILL_ACTIVO]: Fix re-mount state reset & ID Sync
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: currentModule ahora persiste en localStorage.
 *    Sobrevive re-mounts causados por eventos SIGNED_IN repetidos
 *    de Supabase. La clave 'sc_active_module' se limpia en logout.
 * ------------------------------------------------------------
 */
import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';

import DashboardLayout from './components/Layout/DashboardLayout';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import Login      from './pages/Login';
import AnalisisDatos from './pages/AnalisisDatos';
import Insumos    from './pages/Insumos';
import Recetas    from './pages/Recetas';
import Produccion from './pages/Produccion';

const MODULE_KEY = 'sc_active_module';

export default function App() {
  const { user, loading, logout } = useAuth();

  // Lee el módulo activo desde localStorage — sobrevive re-mounts
  const [currentModule, setCurrentModule] = useState(
    () => localStorage.getItem(MODULE_KEY) ?? 'insumos'
  );

  // Persiste el módulo activo en cada cambio
  const handleModuleChange = (moduleId) => {
    localStorage.setItem(MODULE_KEY, moduleId);
    setCurrentModule(moduleId);
  };

  // Limpia el módulo guardado al hacer logout
  const handleLogout = () => {
    localStorage.removeItem(MODULE_KEY);
    logout();
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentModule]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--morae-champagne)] flex flex-col items-center justify-center relative overflow-hidden font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(193,130,118,0.08)_0%,transparent_60%)]" />
        <h1 className="font-serif text-3xl font-light text-[#4a1521] animate-pulse tracking-widest z-10">
          Morae
        </h1>
        <span className="text-[10px] tracking-[0.3em] text-[var(--morae-terracota)] uppercase mt-3 z-10 font-semibold animate-pulse">
          Sincronizando
        </span>
        {/* Nota: Asegúrate de tener el keyframe 'loading' en tu CSS/Tailwind config */}
        <div className="mt-8 w-48 h-0.5 bg-[#c18276]/20 rounded overflow-hidden relative">
          <div className="absolute h-full w-1/3 bg-[#c18276] animate-[loading_1.8s_infinite_linear]" />
        </div>
      </div>
    );
  }

  if (!user) return <Login />;

  const cleanRole = user.role || 'visor';
  const cleanName = user.nombre || user.username || 'Operador';

  return (
    <DashboardLayout
      currentModule={currentModule}
      setCurrentModule={handleModuleChange}
      onLogout={handleLogout}
      userRole={cleanRole}
      userName={cleanName}
    >
      {currentModule === 'insumos' ? (
        <ErrorBoundary moduleName="Almacén de Insumos">
          <Insumos userRole={cleanRole} />
        </ErrorBoundary>
      ) : currentModule === 'recetas' ? (
        <ErrorBoundary moduleName="Recetario">
          <Recetas userRole={cleanRole} />
        </ErrorBoundary>
      ) : currentModule === 'produccion' ? (
        <ErrorBoundary moduleName="Producción y Lotes">
          <Produccion userRole={cleanRole} />
        </ErrorBoundary>
      ) : currentModule === 'analisis' ? (
        <ErrorBoundary moduleName="Análisis de Datos">
          <AnalisisDatos />
        </ErrorBoundary>
      ) : (
        <div className="bg-white/80 border border-[#c18276]/20 rounded-2xl p-12 text-center max-w-xl mx-auto shadow-sm mt-12 animate-fadeIn">
          <div className="w-14 h-14 bg-[#c18276]/10 rounded-xl flex items-center justify-center text-xl mx-auto mb-5 text-[#4a1521] border border-[#c18276]/20">
            ✨
          </div>
          <h2 className="font-serif text-2xl font-light text-[#4a1521] tracking-wide">
            Módulo en Maquetación Fina
          </h2>
          <p className="text-[#2A1B14]/60 text-xs mt-3 max-w-sm mx-auto font-light leading-relaxed">
            La arquitectura relacional conectada se encuentra lista. El lienzo visual de este módulo está siendo pulido para asegurar el estándar de alta repostería.
          </p>
        </div>
      )}
    </DashboardLayout>
  );
}
/* [END OF MODIFICATION]: currentModule persiste en localStorage bajo
   clave 'sc_active_module'. Inmune a re-mounts por SIGNED_IN repetidos.
   handleLogout limpia la clave al cerrar sesión. */