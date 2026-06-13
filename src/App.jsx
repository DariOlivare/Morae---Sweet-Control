/* [FILE]: src/App.jsx
   [ROLE]: Cortafuegos de Rutas, Inyección de Contextos y Punto de Entrada Visual
   [MODIFIED]: Integración de DashboardLayout Renovado y Sanitización ESLint por [/FRONTEND]
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: Intercepta de forma inmediata el estado global del usuario.
 * Si el token es inválido, desmonta la interfaz e impide fugas de memoria del perfil.
 * ✨ NOTA FRONTEND (Review): Transición fluida libre de parpadeos lumínicos.
 * - ESLint: Reemplazo de variables de error no utilizadas y escape de textos crudos.
 * ------------------------------------------------------------
 */
import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';

import DashboardLayout from './components/Layout/DashboardLayout';
import Insumos from './pages/Insumos';
import Login from './pages/Login';
import Recetas from './pages/Recetas';

export default function App() {
  const { user, loading, logout } = useAuth();
  const [currentModule, setCurrentModule] = useState('insumos');

  // Asegurar reset de scroll estético al transicionar entre módulos nobles
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentModule]);

  // Pantalla de Carga Homologada - Blindada contra HMR
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f9f6f0] flex flex-col items-center justify-center relative overflow-hidden font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(193,130,118,0.08)_0%,transparent_60%)]" />
        <h1 className="font-serif text-3xl font-light text-[#4a1521] animate-pulse tracking-widest z-10">
          Morae
        </h1>
        <span className="text-[10px] tracking-[0.3em] text-[#c18276] uppercase mt-3 z-10 font-semibold animate-pulse">
          Sincronizando
        </span>
        {/* Barra de progreso sutil para feedback visual */}
        <div className="mt-8 w-48 h-0.5 bg-[#c18276]/20 rounded overflow-hidden">
          <div className="h-full w-1/3 bg-[#c18276] animate-[loading_1.8s_infinite_linear]" />
        </div>
      </div>
    );
  }

  // Interceptor de Sesión Activa
  if (!user) {
    return <Login />;
  }

  // Extracción defensiva de metadatos del usuario para pasar a la interfaz de navegación
  const cleanRole = user.role || 'visor';
  const cleanName = user.nombre || user.username || 'Operador de Bóveda';

  // DEBUG TEMPORAL — eliminar tras confirmar
  console.log('[App] user.role:', user?.role);
  console.log('[App] cleanRole:', cleanRole);

  return (
    <DashboardLayout
      currentModule={currentModule}
      setCurrentModule={setCurrentModule}
      onLogout={logout}
      userRole={cleanRole}
      userName={cleanName}
    >
      {currentModule === 'insumos' ? (
          <Insumos userRole={cleanRole} />
        ) : currentModule === 'recetas' ? (
          <Recetas userRole={cleanRole} />
      ) : (
        /* Marcador de Posición Estilizado para Módulos en Desarrollo */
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
/* [END OF MODIFICATION]: App.jsx unificado con el nuevo shell y libre de warnings de linter en VS Code */