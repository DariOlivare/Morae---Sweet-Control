/* [FILE]: src/features/analisis/services/analisisService.js
   [ROLE_STATE]: /BACKEND
   [SKILL_ACTIVO]: SecurityReview — agrega p_categoria al payload
*/
export const fetchAnalisisEjecutivo = async (fechaDesde, fechaHasta, categoria = null) => {
  const claveAuth = Object.keys(localStorage).find(k => k.includes('auth-token'));
  const sesion    = claveAuth ? JSON.parse(localStorage.getItem(claveAuth)) : null;
  if (!sesion?.access_token) throw new Error('Sin sesión activa. Inicia sesión nuevamente.');

  const res = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/obtener_analisis_ejecutivo`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey:        import.meta.env.VITE_SUPABASE_ANON_KEY,
        Authorization: `Bearer ${sesion.access_token}`,
      },
      body: JSON.stringify({
        p_fecha_desde: fechaDesde,
        p_fecha_hasta: fechaHasta,
        p_categoria:   categoria && categoria !== 'Todos' ? categoria : null,
      }),
    }
  );

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.hint || 'Error al cargar el análisis ejecutivo.');
  return data;
};
/* [END OF MODIFICATION]: analisisService.js — agrega p_categoria, normaliza 'Todos' a NULL antes de enviar */