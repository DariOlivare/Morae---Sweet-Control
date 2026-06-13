/* [FILE]: src/shared/components/Toast/ToastProvider.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module shared/components/Toast/ToastProvider
 * @description Contexto global de notificaciones.
 * Renderiza toasts en un Portal fijo bottom-right,
 * independiente de modales y drawers.
 *
 * @example — En cualquier componente:
 *   import { useToast } from '@/shared/components/Toast';
 *   const { toast } = useToast();
 *   toast.success('Insumo guardado correctamente.');
 *   toast.error('No se pudo conectar.');
 */
import { createContext, useCallback, useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import { Toast } from './Toast';

const ToastContext = createContext(null);

let _idCounter = 0;
const nextId = () => `toast-${++_idCounter}`;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const add = useCallback((message, type = 'info', duration = 4000) => {
    const id = nextId();
    setToasts(prev => [...prev, { id, message, type, duration }]);
  }, []);

  const remove = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // API pública — toast.success(), toast.error(), toast.warning(), toast.info()
  const toast = {
    success: (msg, dur) => add(msg, 'success', dur),
    error:   (msg, dur) => add(msg, 'error',   dur),
    warning: (msg, dur) => add(msg, 'warning', dur),
    info:    (msg, dur) => add(msg, 'info',    dur),
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      {/* Portal — se renderiza fuera del árbol de componentes */}
      {createPortal(
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 items-end">
          {toasts.map(t => (
            <Toast
              key={t.id}
              id={t.id}
              message={t.message}
              type={t.type}
              duration={t.duration}
              onRemove={remove}
            />
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

/**
 * @returns {{ toast: { success, error, warning, info } }}
 * @throws {Error} Si se usa fuera de ToastProvider
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('[useToast] Debe usarse dentro de <ToastProvider>');
  return ctx;
}
/* [END OF MODIFICATION]: ToastProvider con Portal y API limpia */