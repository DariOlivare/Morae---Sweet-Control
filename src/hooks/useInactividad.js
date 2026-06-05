/* [FILE]: src/hooks/useInactividad.js
   [ROLE]: Monitor de inactividad del usuario en el DOM
   [MODIFIED]: Inicialización por Backend Architect
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: 
 * - Escucha eventos físicos en la interfaz para refrescar el token de inactividad.
 * - Forzar cierre de sesión transaccional al cumplirse los 30 minutos regulados.
 * ------------------------------------------------------------
 */
import { useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useInactividad = (tiempoLimiteMs = 30 * 60 * 1000) => {
  const { user, logout } = useContext(AuthContext);
  const temporizadorRef = useRef(null);

  useEffect(() => {
    if (!user) return; // Sólo monitorizar si el usuario está autenticado

    const reiniciarTemporizador = () => {
      if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
      
      temporizadorRef.current = setTimeout(() => {
        console.log("[AUDITORÍA][SEGURIDAD] Sesión cerrada automáticamente por inactividad de 30 minutos.");
        logout();
      }, tiempoLimiteMs);
    };

    // Eventos del DOM a monitorear
    const eventos = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    
    eventos.forEach(evento => window.addEventListener(evento, reiniciarTemporizador));
    
    // Inicializar el primer conteo
    reiniciarTemporizador();

    return () => {
      if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
      eventos.forEach(evento => window.removeEventListener(evento, reiniciarTemporizador));
    };
  }, [user, logout, tiempoLimiteMs]);
};

/* [END OF MODIFICATION]: Monitor atómico de inactividad desplegado. */