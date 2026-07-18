/* [FILE]: src/features/auth/hooks/useInactividad.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: SecurityReview
*/
/**
 * @module auth/hooks/useInactividad
 * @description Cierra sesión automáticamente tras INACTIVIDAD_TIMEOUT_MS
 * sin interacción. Montar solo dentro de DashboardLayout (nunca en App).
 * @param {number} [tiempoLimiteMs]
 */
import { useEffect, useRef, useContext, useCallback } from 'react';
import { AuthContext } from '@/context/authContextObject';
import { INACTIVIDAD_TIMEOUT_MS } from '../constants';

const EVENTOS = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart', 'focus'];

export const useInactividad = (tiempoLimiteMs = INACTIVIDAD_TIMEOUT_MS) => {
  const { user, logout } = useContext(AuthContext);
  const timerRef   = useRef(null);
  const mountedRef = useRef(true);

  const reiniciar = useCallback(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (mountedRef.current && user) logout();
    }, tiempoLimiteMs);
  }, [user, logout, tiempoLimiteMs]);

  useEffect(() => {
    mountedRef.current = true;
    if (!user) { clearTimeout(timerRef.current); return; }

    EVENTOS.forEach(ev => window.addEventListener(ev, reiniciar, { passive: true }));
    reiniciar();

    return () => {
      mountedRef.current = false;
      clearTimeout(timerRef.current);
      EVENTOS.forEach(ev => window.removeEventListener(ev, reiniciar));
    };
  }, [user, reiniciar]);
};
/* [END OF MODIFICATION]: useInactividad con constante centralizada */