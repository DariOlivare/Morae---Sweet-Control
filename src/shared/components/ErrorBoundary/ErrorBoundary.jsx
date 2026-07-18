/* [FILE]: src/shared/components/ErrorBoundary/ErrorBoundary.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo componente, ErrorBoundary reutilizable por módulo
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: ErrorBoundary genérico, parametrizado por
 *    moduleName — evita 3 clases duplicadas (Insumos/Recetas/
 *    Producción). Se monta UNA vez por módulo en App.jsx, envolviendo
 *    cada <Insumos />, <Recetas />, <Produccion /> — así un error de
 *    render en un módulo no tumba el dashboard completo (el global de
 *    main.jsx sigue existiendo para fallos de init de AuthProvider).
 *
 *    Distinto en propósito del ErrorBoundary de main.jsx: ese protege
 *    el arranque de la app (Supabase mal configurado, etc.); este
 *    protege errores de render DENTRO de un módulo ya autenticado.
 * ------------------------------------------------------------
 */
import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error, info) {
    // Log local — reemplazar por servicio de logging real si se agrega uno
    console.error(`[ErrorBoundary:${this.props.moduleName}]`, error, info);
  }

  handleReintentar = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="eyebrow-morae">Error en {this.props.moduleName}</p>
          <h2 className="font-serif text-2xl" style={{ color: 'var(--morae-espresso)' }}>
            Algo no salió bien
          </h2>
          <p className="text-xs max-w-sm" style={{ color: 'var(--morae-text-muted)' }}>
            {this.state.message || 'Ocurrió un error inesperado en este módulo.'}
          </p>
          <button
            type="button"
            onClick={this.handleReintentar}
            className="btn-morae mt-2"
          >
            Reintentar
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
/* [END OF MODIFICATION]: ErrorBoundary.jsx — nuevo componente genérico,
   un solo archivo reutilizado con prop moduleName en vez de 3 clases
   duplicadas. */