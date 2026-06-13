/* [FILE]: src/features/auth/constants.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module auth/constants
 * @description Valores fijos del módulo de autenticación.
 * Centraliza aquí cualquier valor que defina el comportamiento de login/logout.
 * Si cambia la política (ej. timeout, intentos), hay exactamente un lugar donde tocar.
 */

/** Dominio interno que Supabase usa para autenticar por username */
export const AUTH_DOMAIN                     = '@sweetcontrol.local';

/** Segundos de bloqueo tras alcanzar MAX_INTENTOS_FALLIDOS */
export const COOLDOWN_SEGUNDOS               = 5;

/** Cantidad de intentos fallidos antes de activar el cooldown */
export const MAX_INTENTOS_FALLIDOS           = 3;

/** Milisegundos antes de considerar el login como timeout de red */
export const LOGIN_TIMEOUT_MS                = 10_000;

/** Milisegundos de inactividad antes de cerrar sesión automáticamente */
export const INACTIVIDAD_TIMEOUT_MS          = 30 * 60 * 1000;

/** Rol asignado por defecto cuando perfiles no tiene registro para el UID */
export const ROL_FALLBACK                    = 'operador';

/** Clave de sessionStorage donde Supabase guarda el token de sesión */
export const SUPABASE_SESSION_KEY_FRAGMENT   = 'auth-token';
/* [END OF MODIFICATION]: Constantes de auth centralizadas */