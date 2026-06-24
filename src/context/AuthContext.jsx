/* [FILE]: src/context/AuthContext.jsx
   [ROLE_STATE]: /BACKEND
   [SKILL_ACTIVO]: SecurityReview — fix de causa raíz: fetch directo evita el lock contention del SDK
*/
import { createContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { supabase } from '../backend/supabaseClient';

export const AuthContext = createContext({});

const ROLES_VALIDOS = ['admin', 'operador', 'visor', 'gerente'];
const dev = (...args) => { if (import.meta.env.DEV) console.log(...args); };

/**
 * @param {string} uid
 * @returns {Promise<{rol: string, nombre?: string, username?: string}>}
 * @throws {Error} Si la query falla, da timeout, o el rol no es válido.
 *   FAIL-CLOSED: el llamador trata cualquier excepción como
 *   "no se pudo verificar este usuario" — nunca asume un rol aquí.
 *
 * Usa fetch() nativo en vez de supabase.from() — el mismo workaround
 * documentado en recetasService.js (BK-01): supabase.from()/rpc()
 * compite por el lock interno del SDK (navigator.locks) cuando hay
 * múltiples getSession() concurrentes, causando timeouts intermitentes.
 */
const fetchPerfil = async (uid) => {
  dev('[AUTH] fetchPerfil iniciado para UID:', uid);

  const claveAuth = Object.keys(localStorage).find(k => k.includes('auth-token'));
  const sesion = claveAuth ? JSON.parse(localStorage.getItem(claveAuth)) : null;
  if (!sesion?.access_token) {
    throw new Error('PERFIL_SIN_SESION');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/perfiles?id=eq.${uid}&select=nombre,username,rol`,
      {
        headers: {
          apikey:        import.meta.env.VITE_SUPABASE_ANON_KEY,
          Authorization: `Bearer ${sesion.access_token}`,
        },
        signal: controller.signal,
      }
    );
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`PERFIL_QUERY_ERROR: HTTP ${res.status}`);
    }

    const rows = await res.json();
    const data = rows?.[0];

    if (!data?.rol || !ROLES_VALIDOS.includes(data.rol)) {
      throw new Error(`PERFIL_ROL_INVALIDO: "${data?.rol}"`);
    }

    dev('[AUTH] Perfil obtenido:', data.rol);
    return data;

  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const mountedRef            = useRef(true);
  const userRef               = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => {
      if (mountedRef.current) {
        console.warn('[AUTH] Safety timeout — liberando loading.');
        setLoading(false);
      }
    }, 6000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    mountedRef.current = true;

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        dev(`[AUTH] Evento: ${event}`);
        if (!mountedRef.current) return;

        if (event === 'TOKEN_REFRESHED') {
          if (mountedRef.current) setLoading(false);
          return;
        }

        if (session?.user && userRef.current?.id === session.user.id) {
          if (mountedRef.current) setLoading(false);
          return;
        }

        if (!session?.user) {
          if (mountedRef.current) setUser(null);
          if (mountedRef.current) setLoading(false);
          return;
        }

        try {
          const perfil = await fetchPerfil(session.user.id);
          if (mountedRef.current) {
            setUser({
              id:       session.user.id,
              email:    session.user.email,
              role:     perfil.rol,
              nombre:   perfil.nombre,
              username: perfil.username,
            });
          }
        } catch (err) {
          // FAIL-CLOSED: no se pudo verificar el perfil → no se asume rol.
          // No se llama signOut() aquí — eso disparaba un nuevo evento
          // SIGNED_OUT de vuelta a este mismo listener (re-entrancia).
          // Basta con dejar user=null; la UI mostrará el login.
          console.error('[AUTH] No se pudo verificar el perfil:', err.message);
          if (mountedRef.current) setUser(null);
        } finally {
          if (mountedRef.current) setLoading(false);
        }
      }
    );

    return () => {
      mountedRef.current = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (username, password) => {
    const email = `${username.trim().toLowerCase()}@sweetcontrol.local`;
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      const esErrorRed =
        error.message?.toLowerCase().includes('fetch')   ||
        error.message?.toLowerCase().includes('network') ||
        error.status === 0;
      throw new Error(esErrorRed ? 'NETWORK_ERROR' : 'AUTH_FAILED');
    }
    return data;
  }, []);

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('[AUTH] Error al cerrar sesión en el servidor:', error.message);
    }
    setUser(null);
    setLoading(false);
    localStorage.removeItem('sc_active_module');
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
/* [END OF MODIFICATION]: fetchPerfil usa fetch() directo (bypasea el lock
   del SDK) — fix de causa raíz, no solo síntoma. Catch ya no llama
   signOut() para evitar re-entrancia en el listener. Fail-closed intacto. */