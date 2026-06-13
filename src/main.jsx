/* [FILE]: src/main.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: SecurityReview + CodeReview
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: [INACTIVO - ROL FRONTEND]
 * ✨ NOTA FRONTEND: StrictMode reactivado — el bug de double-mount
 * de useInactividad fue resuelto al mover el hook a DashboardLayout.
 * ErrorBoundary mínimo protege contra fallos de init de AuthProvider
 * o configuración incorrecta de Supabase (.env ausente).
 * ------------------------------------------------------------
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider }  from './context/AuthContext';
import { ToastProvider } from '@/shared/components/Toast';
import './index.css';

// ── ERROR BOUNDARY — captura fallos de inicialización ────────────
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f9f6f0] flex flex-col items-center justify-center gap-4 font-sans">
          <h1 className="font-serif text-2xl text-[#4a1521] tracking-widest">Morae</h1>
          <p className="text-xs text-[#c18276] uppercase tracking-widest">
            Error de inicialización
          </p>
          <p className="text-[11px] text-[#2A1B14]/50 max-w-xs text-center leading-relaxed">
            {this.state.message ||
              'No se pudo conectar con el sistema. Verifica la configuración del servidor.'}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── PUNTO DE ENTRADA ─────────────────────────────────────────────
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

/* [END OF MODIFICATION]: StrictMode reactivado. ErrorBoundary inyectado.
   authBackend eliminado de supabaseClient. autoRefreshToken deshabilitado.
   Árbol de providers limpio y auditado. */