/* [FILE]: src/features/auth/hooks/useAuth.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module auth/hooks/useAuth
 * @description Consumidor del AuthContext. Lanza error descriptivo
 * si se usa fuera del AuthProvider para facilitar el debugging.
 * @returns {{ user, loading, login, logout }}
 */
import { useContext } from 'react';
import { AuthContext } from '@/context/authContextObject';

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('[useAuth] Debe usarse dentro de <AuthProvider>');
  return ctx;
};
/* [END OF MODIFICATION]: useAuth con mensaje de error descriptivo */