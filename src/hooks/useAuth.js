/* [FILE]: src/hooks/useAuth.js
   [ROLE]: Abstracción Perimetral de Consumo de Identidad
   [MODIFIED]: Aseguramiento de Desestructuración Conforme para ESLint por [/FRONTEND]
*/
/**
 * SWEET CONTROL - AMORAE ARCHITECTURE
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND (Review): Garantiza una exportación nombrada limpia para 
 * evitar que los componentes hijos reciban punteros nulos o indefinidos.
 * ------------------------------------------------------------
 */

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function useAuth() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth debe ser consumido estrictamente dentro de un AuthProvider');
  }
  
  return context;
}
/* [END OF MODIFICATION]: Hook unificado y blindado contra retornos indefinidos */