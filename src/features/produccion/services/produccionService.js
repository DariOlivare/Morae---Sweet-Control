/* [FILE]: src/features/produccion/services/produccionService.js
   [ROLE_STATE]: Frontend Architect
   [SKILL_ACTIVO]: CodeReview — separación service/hook, llamadas Supabase aisladas
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: Todas las llamadas a Supabase/RPCs de M05
 *    pasan por este service. Los hooks consumen funciones puras.
 *    Nunca llames supabase directamente desde un componente.
 * ------------------------------------------------------------
 */

import { supabase } from '@/backend/supabaseClient';

/** Carga todas las recetas activas para el selector de la Calculadora */
export async function fetchRecetasActivas() {
  const { data, error } = await supabase
    .from('v_recetas_completas')
    .select('id, nombre, cantidad_base, icono, color_acento, categoria, costo_por_unidad, costo_total_base, es_producible')
    .eq('activo', true)
    .eq('es_borrador', false)
    .order('nombre', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/** Verifica si hay stock suficiente para producir N unidades de una receta */
export async function verificarStock(recetaId, unidades) {
  const { data, error } = await supabase
    .rpc('verificar_stock_para_receta', {
      p_receta_id: recetaId,
      p_unidades:  unidades,
    });

  if (error) throw error;
  return data ?? [];
}

/** Calcula el costo proyectado para N unidades (sin efecto en DB) */
export async function calcularCosto(recetaId, unidades) {
  const { data, error } = await supabase
    .rpc('calcular_costo_receta', {
      p_receta_id: recetaId,
      p_unidades:  unidades,
    });

  if (error) throw error;
  return data ?? [];
}

/** Carga todos los lotes de producción con datos de receta */
export async function fetchLotes() {
  const { data, error } = await supabase
    .from('lotes_produccion')
    .select(`
      *,
      recetas ( nombre, icono, color_acento, categoria )
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

/** Obtiene los ingredientes snapshot de un lote específico */
export async function fetchIngredientesLote(loteId) {
  const { data, error } = await supabase
    .from('ingredientes_lote')
    .select('*')
    .eq('lote_id', loteId)
    .order('costo_parcial', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

/** KPI cards del header de Producción */
export async function fetchMetricas() {
  const { data, error } = await supabase
    .rpc('obtener_metricas_produccion');

  if (error) throw error;
  return data?.[0] ?? null;
}

/** Sincroniza lotes vencidos en DB antes de cargar (sin retorno relevante) */
export async function sincronizarVencidos() {
  const { error } = await supabase.rpc('marcar_lotes_vencidos');
  if (error) console.warn('[produccionService] sincronizarVencidos:', error.message);
}

/** Registra un lote nuevo (transacción atómica en DB) */
export async function registrarLote({ recetaId, unidades, precioUnitario, margenPorcentaje, notas }) {
  const { data, error } = await supabase
    .rpc('registrar_lote_produccion', {
      p_receta_id:         recetaId,
      p_unidades:          unidades,
      p_precio_unitario:   precioUnitario,
      p_margen_porcentaje: margenPorcentaje ?? null,
      p_notas:             notas ?? null,
    });

  if (error) throw error;
  // Ahora data[0] incluye: { lote_id, codigo_lote, costo_total, estado }
  return data?.[0] ?? null;
}

/** Registra venta parcial o total de un lote */
export async function registrarVenta(loteId, unidadesVendidas) {
  const { data, error } = await supabase
    .rpc('registrar_venta_lote', {
      p_lote_id:          loteId,
      p_unidades_vendidas: unidadesVendidas,
    });

  if (error) throw error;
  return data?.[0] ?? null;
}

/** Resuelve un lote vencido: 'perdida_total' o 'reincorporar' */
export async function resolverLoteVencido(loteId, tipoResolucion) {
  const { data, error } = await supabase
    .rpc('resolver_lote_vencido', {
      p_lote_id:          loteId,
      p_tipo_resolucion:  tipoResolucion,
    });

  if (error) throw error;
  return data?.[0] ?? null;
}

/* [END OF MODIFICATION]: produccionService — 9 funciones puras que
   encapsulan todas las llamadas Supabase de M05. */