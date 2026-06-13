/* [FILE]: src/context/AuthContext.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: SecurityReview
*/
import { createContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { supabase } from '../backend/supabaseClient';

export const AuthContext = createContext({});

/**
 * @param {string|null} uid
 * @returns {Promise<{rol: string, nombre?: string, username?: string}>}
 * Timeout de 5s — si perfiles no responde, continúa con rol base
 * para no bloquear la UI indefinidamente.
 */
const fetchPerfil = async (uid) => {
  if (!uid) {
    console.warn('[AUTH] fetchPerfil sin UID — rol base.');
    return { rol: 'operador' };
  }
  console.log('[AUTH] fetchPerfil iniciado para UID:', uid);

  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('PERFIL_TIMEOUT')), 5000)
    );

    const queryPromise = supabase
      .from('perfiles')
      .select('nombre, username, rol')
      .eq('id', uid)
      .single();

    const { data, error } = await Promise.race([queryPromise, timeoutPromise]);

    if (error) {
      console.warn('[AUTH] Error en fetchPerfil:', error.message);
      return { rol: 'operador' };
    }

    console.log('[AUTH] Perfil obtenido:', data?.rol);
    return data || { rol: 'operador' };

  } catch (err) {
    console.warn('[AUTH] fetchPerfil timeout o excepción:', err.message);
    return { rol: 'operador' };
  }
};

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const mountedRef            = useRef(true);

  // ── Timeout de seguridad — libera loading si onAuthStateChange
  //    tarda más de 6s (ej. red lenta, Supabase frío)
  useEffect(() => {
    const t = setTimeout(() => {
      if (mountedRef.current) {
        console.warn('[AUTH] Safety timeout — liberando loading.');
        setLoading(false);
      }
    }, 6000);
    return () => clearTimeout(t);
  }, []);

  // ── Listener principal — única fuente de verdad de sesión ──
  useEffect(() => {
    mountedRef.current = true;

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log(`[AUTH] Evento: ${event}`);
        if (!mountedRef.current) return;

        // TOKEN_REFRESHED solo renueva el JWT — no cambia el perfil.
        // Re-fetchear aquí causa race condition que pisa el rol con el fallback.
        if (event === 'TOKEN_REFRESHED') {
          if (mountedRef.current) setLoading(false);
          return;
        }

        try {
          if (session?.user) {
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
          } else {
            if (mountedRef.current) setUser(null);
          }
        } catch (err) {
          console.error('[AUTH] Error en listener:', err);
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
    setUser(null);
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
    setUser(null);
    setLoading(false);
    await supabase.auth.signOut().catch(() => {});
    localStorage.clear();
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
/* [END OF MODIFICATION]: fetchPerfil con timeout 5s — safety timeout 6s
   — mountedRef declarado antes de useEffects — único listener de sesión */