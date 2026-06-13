/* [FILE]: src/features/auth/index.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module features/auth
 * @description Barrel export del feature de autenticación.
 * Importar siempre desde '@/features/auth', nunca desde sub-rutas internas.
 *
 * @example
 * import { useAuth, useInactividad, LOGIN_TIMEOUT_MS } from '@/features/auth';
 */
export { useAuth }        from './hooks/useAuth';
export { useInactividad } from './hooks/useInactividad';
export {
  loginConUsername,
  cerrarSesion,
  fetchPerfil,
} from './services/authService';
export {
  AUTH_DOMAIN,
  COOLDOWN_SEGUNDOS,
  MAX_INTENTOS_FALLIDOS,
  LOGIN_TIMEOUT_MS,
  INACTIVIDAD_TIMEOUT_MS,
  ROL_FALLBACK,
} from './constants';
/* [END OF MODIFICATION]: Barrel export de auth */