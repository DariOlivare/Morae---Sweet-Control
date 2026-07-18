/* [FILE]: src/features/produccion/services/produccionService.js
   [ROLE_STATE]: Frontend Architect
   [SKILL_ACTIVO]: CodeReview — DT-PAGINACION-PRODUCCION: agrega fetchLotesPaginado, deja fetchLotes intacta (sin consumidores nuevos)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: fetchLotes() (sin paginar) se mantiene en el
 *    archivo — ningún consumidor la llama tras este cambio, pero no
 *    se elimina aquí (fuera del alcance verificado de este ticket).
 * ------------------------------------------------------------
 */

import { supabase } from '@/backend/supabaseClient';

/** Carga todas las recetas activas para el selector de la Calculadora */
export async function fetchRecetasActivas() {
  const { data, error } = await supabase
    .from('v_recetas_completas')
    .select('id, nombre, cantidad_base, icono, color_acento, categoria, costo_por_unidad, costo_total_base, es_producible, imagen_url')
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

/**
 * Carga lotes paginados por vista ('activos' | 'historial').
 * @param {object} params
 * @param {number} params.pagina
 * @param {number} params.tamanoPagina
 * @param {'activos'|'historial'} params.vista
 * @returns {Promise<Array>} filas con `total_count` en cada una
 */
export async function fetchLotesPaginado({ pagina, tamanoPagina, vista }) {
  const { data, error } = await supabase
    .rpc('obtener_lotes_paginado', {
      p_pagina:        pagina,
      p_tamano_pagina: tamanoPagina,
      p_vista:         vista,
    });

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
/* [END OF MODIFICATION]: produccionService.js — agrega
   fetchLotesPaginado. Las 9 funciones anteriores quedan intactas
   (fetchLotes incluida, aunque sin consumidores). */