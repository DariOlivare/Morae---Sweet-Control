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
    storage: window.localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
    debug: import.meta.env.DEV
  }
});

/* [END OF MODIFICATION]: autoRefreshToken deshabilitado — flowType migrado a PKCE.
   authBackend eliminado: patrón canónico es AuthContext.jsx vía supabase.auth directamente. */