/* [FILE]: src/backend/supabaseClient.js
   [ROLE]: Singleton de inicialización y Wrapper de Autenticación
   [MODIFIED]: Refactorización para persistencia en sessionStorage por Backend Architect
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: 
 * - Se añade auth: { storage: window.sessionStorage } para garantizar que el JWT muera al cerrar el navegador.
 * - Evitamos fugas de tokens persistentes en disco duro local.
 * ------------------------------------------------------------
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("CRÍTICO: Faltan las credenciales de Supabase en el archivo .env");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: window.sessionStorage,
    autoRefreshToken: true,
    persistSession: true
  }
});

export const authBackend = {
  loginConUsername: async (username, password) => {
    const emailMapeado = `${username.trim().toLowerCase()}@sweetcontrol.local`;
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailMapeado,
      password: password
    });

    if (error) {
      console.warn(`[AUDITORÍA][LOGIN_FALLIDO] Acceso denegado: ${username}. Razón: ${error.message}`);
      return { success: false, error: error.message };
    }

    console.log(`[AUDITORÍA][LOGIN_EXITOSO] UUID asignado: ${data.user.id}`);
    return { success: true, user: data.user, session: data.session };
  },

  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error(`[AUDITORÍA][LOGOUT_ERROR] Fallo al destruir sesión: ${error.message}`);
      return { success: false, error: error.message };
    }
    return { success: true };
  }
};

/* [END OF MODIFICATION]: Configuración de persistencia temporal inyectada exitosamente. */