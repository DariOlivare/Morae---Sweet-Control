/* [FILE]: src/shared/components/Toast/ToastContext.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extraído de ToastProvider.jsx para cumplir react-refresh/only-export-components
*/
import { createContext, useContext } from 'react';

export const ToastContext = createContext(null);

/**
 * @returns {{ toast: { success, error, warning, info } }}
 * @throws {Error} Si se usa fuera de ToastProvider
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('[useToast] Debe usarse dentro de <ToastProvider>');
  return ctx;
}
/* [END OF MODIFICATION]: nuevo archivo — Context + hook, sin componentes */