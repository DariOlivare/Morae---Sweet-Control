/* [FILE]: src/features/auth/index.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — agrega export de useLoginForm (nuevo hook público del feature)
*/
export { useAuth }        from './hooks/useAuth';
export { useInactividad } from './hooks/useInactividad';
export { useLoginForm }   from './hooks/useLoginForm';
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
/* [END OF MODIFICATION]: barrel de auth — agrega useLoginForm como
   export público del feature, mismo patrón que useAuth/useInactividad. */