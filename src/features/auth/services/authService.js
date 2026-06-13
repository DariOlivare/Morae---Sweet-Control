/* [FILE]: src/features/auth/services/authService.js
   [ROLE_STATE]: /BACKEND
   [SKILL_ACTIVO]: SecurityReview
*/
/**
 * @module auth/services/authService
 * @description Capa de abstracción de red para operaciones de autenticación.
 * Ningún componente llama a supabase.auth directamente — todo pasa por aquí.
 * Esto permite cambiar el proveedor de auth sin tocar componentes.
 */
import { supabase } from '../../../backend/supabaseClient';
import { AUTH_DOMAIN, ROL_FALLBACK } from '../constants';

/**
 * Construye el email interno a partir del username público.
 * @param {string} username - Nombre de usuario sin dominio (ej. "dario")
 * @returns {string} Email interno (ej. "dario@sweetcontrol.local")
 */
const buildEmail = (username) =>
  `${username.trim().toLowerCase()}${AUTH_DOMAIN}`;

/**
 * Autentica al usuario con username + contraseña.
 * @param {string} username - Sin dominio ni @
 * @param {string} password - Contraseña en texto plano
 * @returns {Promise<import('@supabase/supabase-js').AuthResponse>}
 * @throws {'AUTH_FAILED'} Credenciales incorrectas
 * @throws {'NETWORK_ERROR'} Sin conexión o timeout
 */
export const loginConUsername = async (username, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: buildEmail(username),
    password,
  });

  if (error) {
    const esErrorRed =
      error.message?.toLowerCase().includes('fetch') ||
      error.message?.toLowerCase().includes('network') ||
      error.status === 0;
    throw new Error(esErrorRed ? 'NETWORK_ERROR' : 'AUTH_FAILED');
  }

  return data;
};

/**
 * Cierra la sesión activa. Fire-and-forget: limpia sessionStorage
 * antes de llamar a Supabase para garantizar el logout aunque falle la red.
 * @returns {Promise<void>}
 */
export const cerrarSesion = async () => {
  await supabase.auth.signOut().catch(() => {});
  localStorage.clear();
};

/**
 * Recupera el perfil del usuario desde public.perfiles.
 * Si no existe el perfil (edge case pre-trigger), retorna rol fallback.
 * @param {string|null} uid - UUID del usuario autenticado
 * @returns {Promise<{rol: string, nombre?: string, username?: string}>}
 */
export const fetchPerfil = async (uid) => {
  if (!uid) return { rol: ROL_FALLBACK };

  try {
    const { data, error } = await supabase
      .from('perfiles')
      .select('nombre, username, rol')
      .eq('id', uid)
      .single();

    if (error) {
      console.warn('[authService] fetchPerfil sin datos:', error.message);
      return { rol: ROL_FALLBACK };
    }

    return data ?? { rol: ROL_FALLBACK };
  } catch (err) {
    console.error('[authService] fetchPerfil excepción:', err);
    return { rol: ROL_FALLBACK };
  }
};
/* [END OF MODIFICATION]: Capa de servicio de auth extraída y documentada */