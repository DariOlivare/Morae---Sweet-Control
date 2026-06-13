/* [FILE]: src/shared/components/Toast/Toast.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module shared/components/Toast
 * @description Componente visual de una notificación individual.
 * Recibe type: 'success' | 'error' | 'warning' | 'info'
 * Se auto-descarta tras `duration` ms.
 */
import { useEffect, useState } from 'react';

const ESTILOS = {
  success: {
    wrapper: 'bg-[var(--morae-success-bg)] border-[var(--morae-success-border)] text-[var(--morae-success-text)]',
    barra:   'bg-[var(--morae-success-text)]',
    icono:   '✨',
  },
  error: {
    wrapper: 'bg-[var(--morae-error-bg)] border-[var(--morae-error-border)] text-[var(--morae-error-text)]',
    barra:   'bg-[var(--morae-error-text)]',
    icono:   '⚠️',
  },
  warning: {
    wrapper: 'bg-[var(--morae-warning-bg)] border-[var(--morae-warning-border)] text-[var(--morae-warning-text)]',
    barra:   'bg-[var(--morae-warning-text)]',
    icono:   '⚠️',
  },
  info: {
    wrapper: 'bg-white border-[var(--morae-border-soft)] text-[var(--morae-espresso)]',
    barra:   'bg-[var(--morae-terracota)]',
    icono:   'ℹ️',
  },
};

/**
 * @param {object}   props
 * @param {string}   props.id        - ID único del toast
 * @param {string}   props.message   - Texto a mostrar
 * @param {'success'|'error'|'warning'|'info'} props.type
 * @param {number}   props.duration  - Ms antes de auto-cerrar (default 4000)
 * @param {Function} props.onRemove  - Callback para eliminar del contexto
 */
export function Toast({ id, message, type = 'info', duration = 4000, onRemove }) {
  const [visible, setVisible] = useState(false);
  const estilo = ESTILOS[type] ?? ESTILOS.info;

  useEffect(() => {
    // Entrada con pequeño delay para activar la animación CSS
    const entrada = setTimeout(() => setVisible(true), 10);
    const salida  = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onRemove(id), 300); // espera fade-out
    }, duration);

    return () => {
      clearTimeout(entrada);
      clearTimeout(salida);
    };
  }, [id, duration, onRemove]);

  return (
    <div
      className={`
        relative w-80 rounded-xl border shadow-lg px-4 py-3
        flex items-start gap-3 overflow-hidden
        transition-all duration-300
        ${estilo.wrapper}
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
      `}
    >
      <span className="text-sm flex-shrink-0 mt-0.5">{estilo.icono}</span>
      <p className="text-xs font-medium leading-relaxed flex-1">{message}</p>
      <button
        type="button"
        onClick={() => onRemove(id)}
        className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity text-sm font-bold"
      >
        ×
      </button>

      {/* Barra de progreso */}
      <div
        className={`absolute bottom-0 left-0 h-[2px] ${estilo.barra}`}
        style={{
          animation: `toast-progress ${duration}ms linear forwards`,
        }}
      />
    </div>
  );
}
/* [END OF MODIFICATION]: Toast individual con barra de progreso */