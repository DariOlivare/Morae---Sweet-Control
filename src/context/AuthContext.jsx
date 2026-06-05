/* [FILE]: src/context/AuthContext.jsx
   [ROLE]: Orquestador de Estado de Sesión y Autenticación
   [MODIFIED]: Optimización de React Fiber (useMemo) y ESLint por [/FRONTEND]
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: [INACTIVO - ROL FRONTEND]
 * ✨ NOTA FRONTEND (Review): 
 * 1. Implementación de useMemo para el valor del Provider (Evita re-renders en cascada).
 * 2. Limpieza estricta de dependencias para ESLint.
 * ------------------------------------------------------------
 */
import { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '../backend/supabaseClient';

export const AuthContext = createContext({});

// [SECURITY] Cruza el UID del JWT con public.perfiles para obtener rol real
const fetchPerfil = async (uid) => {
  try {
    const { data, error } = await supabase
      .from('perfiles')
      .select('nombre, username, rol')
      .eq('id', uid)
      .single();
    if (error) throw error;
    return data;
  } catch {
    // Si no existe perfil, rol más restrictivo por defecto
    return { nombre: null, username: null, rol: 'operador' };
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) throw error;
        
        if (session?.user) {
          const perfil = await fetchPerfil(session.user.id);
          setUser({
            id: session.user.id,
            email: session.user.email,
            role: perfil.rol,
            nombre: perfil.nombre,
            username: perfil.username
          });
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Error de sesión inicial:', err.message);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const perfil = await fetchPerfil(session.user.id);
          setUser({
            id: session.user.id,
            email: session.user.email,
            role: perfil.rol,
            nombre: perfil.nombre,
            username: perfil.username
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (username, password) => {
    const internalEmail = `${username.trim().toLowerCase()}@sweetcontrol.local`;
    const { data, error } = await supabase.auth.signInWithPassword({
      email: internalEmail,
      password: password,
    });
    // [SECURITY] Normalizamos el error antes de propagarlo
    // para evitar que mensajes internos de Supabase escapen al DOM
    if (error) throw new Error('AUTH_FAILED');
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      setLoading(true);
      await supabase.auth.signOut();
    } catch (err) {
      console.error('[AUDITORÍA][LOGOUT_ERROR] Fallo al destruir sesión:', err.message);
    } finally {
      // Limpieza forzada independiente del listener onAuthStateChange
      sessionStorage.clear();
      setUser(null);
      setLoading(false);
    }
  }, []);

  // 🎯 CORE FIX: Memorización del contexto para rendimiento de grado empresarial
  const value = useMemo(() => ({
    user,
    loading,
    login,
    logout
  }), [user, loading, login, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
/* [END OF MODIFICATION]: Contexto estabilizado y blindado. */