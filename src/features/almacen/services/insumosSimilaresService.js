/* [FILE]: src/features/almacen/services/insumosSimilaresService.js
   [ROLE_STATE]: /BACKEND
   [SKILL_ACTIVO]: Ninguno — cablea la RPC ya existente buscar_insumos_similares (DB), cierra la limitación de anti-typo documentada en checkpoint
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: buscar_insumos_similares NO llama auth.uid() en su
 * cuerpo (verificado vía pg_get_functiondef) — el workaround BK-01
 * (fetch directo con JWT de localStorage) NO aplica aquí. Se usa
 * supabase.rpc() estándar sin riesgo de lock contention.
 *
 * ⚠️ Hallazgo de seguridad no bloqueante: esta RPC SECURITY DEFINER no
 * tiene chequeo interno de rol (a diferencia del resto de RPCs del
 * proyecto, que son fail-closed). Solo expone nombre/unidad_medida de
 * insumos activos — riesgo bajo, pero queda documentado por si se
 * decide agregar guarda de rol en una sesión aparte.
 * ------------------------------------------------------------
 */
import { supabase } from '@/backend/supabaseClient';

/**
 * Busca insumos con nombre similar en TODO el catálogo activo (no solo
 * la página visible), vía pg_trgm en servidor.
 *
 * @param {string} nombre - texto a comparar
 * @param {string|null} [insumoIdEdicion=null] - excluye este insumo (modo edición)
 * @param {object} [opciones]
 * @param {number} [opciones.limite=5]
 * @param {number} [opciones.umbralSimilitud=0.3] - escala pg_trgm (0-1),
 *   NO comparable directamente con SIMILITUD_TYPO_THRESHOLD (Levenshtein, 0.72)
 * @returns {Promise<Array<{id:string, nombre:string, unidad_medida:string, similitud:number}>>}
 */
export const buscarInsumosSimilaresRemoto = async (
  nombre,
  insumoIdEdicion = null,
  { limite = 5, umbralSimilitud = 0.3 } = {}
) => {
  if (!nombre?.trim()) return [];

  const { data, error } = await supabase.rpc('buscar_insumos_similares', {
    p_nombre_buscado:      nombre,
    p_insumo_id_edicion:   insumoIdEdicion,
    p_limite:              limite,
    p_umbral_similitud:    umbralSimilitud,
  });

  if (error) {
    console.error('[insumosSimilaresService] Error en buscar_insumos_similares:', error.message);
    return []; // fail-safe: sin resultados remotos, el frontend sigue con detección local
  }

  return data ?? [];
};
/* [END OF MODIFICATION]: nuevo servicio, aísla la llamada RPC. No usa
   fetch directo (BK-01 no aplica — la función no usa auth.uid()). */