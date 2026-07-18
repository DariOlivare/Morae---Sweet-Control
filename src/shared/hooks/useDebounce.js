/* [FILE]: src/shared/hooks/useDebounce.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — hook nuevo, requerido por paginación server-side (evita 1 request por tecla)
*/
/**
 * @module shared/hooks/useDebounce
 * @description Retrasa la propagación de un valor hasta que pasan
 * `delayMs` sin cambios. Uso típico: inputs de búsqueda que disparan
 * llamadas a RPC — sin esto, cada tecla dispararía un fetch.
 *
 * @param {*} valor
 * @param {number} [delayMs=300]
 * @returns {*} valor debounced
 */
import { useState, useEffect } from 'react';

export function useDebounce(valor, delayMs = 300) {
  const [valorDebounced, setValorDebounced] = useState(valor);

  useEffect(() => {
    const timer = setTimeout(() => setValorDebounced(valor), delayMs);
    return () => clearTimeout(timer);
  }, [valor, delayMs]);

  return valorDebounced;
}
/* [END OF MODIFICATION]: useDebounce.js — hook genérico, sin dependencias
   de ningún feature específico. Reutilizable para Recetas/Producción
   cuando se replique el patrón de paginación ahí. */