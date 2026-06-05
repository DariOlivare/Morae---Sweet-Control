/* [FILE]: src/services/insumosService.js
   [ROLE]: Orquestador de Integración y Abstracción de Red para Almacén de Insumos
   [MODIFIED]: Inicialización de Contrato de Red por [/FRONTEND]
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: Consume de manera estricta la vista 'v_insumos_completos' 
 * y delega la inserción a la función RPC 'registrar_o_actualizar_insumo' para mantener la integridad.
 * ✨ NOTA FRONTEND (Review): Realiza el casteo explícito de tipos mediante parseFloat 
 * en el cliente antes del despacho de red para neutralizar el error de tipo de Postgres (42804)[cite: 1, 2].
 * ------------------------------------------------------------
 */

import { supabase } from '../backend/supabaseClient';

/**
 * Recupera el catálogo completo de insumos activos desde la vista optimizada de Supabase.
 * @returns {Promise<Array>} Lista de insumos sanitizada y ordenada.
 */
export const fetchInsumosAlmacen = async () => {
  const { data, error } = await supabase
    .from('v_insumos_completos')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('[SWEET CONTROL ERROR]: Fallo al recuperar vista de almacén:', error.message);
    throw new Error(error.message);
  }
  return data || [];
};

/**
 * Transmuta y envía los datos del formulario hacia el procedimiento almacenado transaccional (Upsert).
 * @param {Object} formLocalData - Datos crudos provenientes del estado del componente de React.
 */
export const guardarInsumoRemoto = async (formLocalData) => {
  // 🛡️ CONTROL DEFENSIVO: Cast de tipos para mitigar el error 42804 de PostgreSQL[cite: 1, 2]
  const cantidadNum = parseFloat(formLocalData.cantidad_comprada);
  const costoNum = parseFloat(formLocalData.costo_total);

  if (isNaN(cantidadNum) || cantidadNum <= 0) {
    throw new Error('La cantidad volumétrica comprada debe ser un valor numérico real mayor a cero.');
  }
  if (isNaN(costoNum) || costoNum <= 0) {
    throw new Error('El costo financiero total de adquisición debe ser mayor a cero.');
  }

  // 🔄 MAPEO DE CONTRATO: Mutación de llaves locales hacia parámetros prefijados con p_
  const { data, error } = await supabase.rpc('registrar_o_actualizar_insumo', {
    p_nombre: formLocalData.nombre.trim(),
    p_unidad_medida: formLocalData.unidad_medida,
    p_cantidad_comprada: cantidadNum,
    p_costo_total: costoNum,
    p_icono: formLocalData.icono || '🧂'
  });

  if (error) {
    console.error('[SWEET CONTROL ERROR]: Violación en ejecución de procedimiento RPC:', error.message);
    throw new Error(error.message);
  }
  return data; // Devuelve objeto con v_id y v_status ('CREATED' o 'UPDATED')
};

/**
 * Invoca el borrado lógico (Soft Delete) de un insumo mediante la interceptación segura del trigger.
 * @param {string} id - Identificador único (UUID) del insumo a remover de la vista visible.
 */
export const eliminarInsumoLogico = async (id) => {
  if (!id) throw new Error('Identificador faltante para procesar la baja del insumo.');
  
  // El trigger 'trg_proteger_borrado_fisico' interceptará este DELETE y lo convertirá en un update activo = false
  const { data, error } = await supabase
    .from('insumos')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('[SWEET CONTROL ERROR]: Denegación de baja lógica en cascada:', error.message);
    throw new Error('No se pudo remover el insumo. Verifique si está en uso activo en el Recetario Maestro.');
  }
  return data;
};

/**
 * Recupera el registro histórico de las últimas 10 modificaciones de un insumo específico.
 * @param {string} insumoId - UUID del ingrediente.
 */
export const fetchHistoricoInsumo = async (insumoId) => {
  const { data, error } = await supabase
    .from('historial_insumos')
    .select('*')
    .eq('insumo_id', insumoId)
    .order('fecha_registro', { ascending: false })
    .limit(10); // Límite estricto fijado por requerimiento de rendimiento premium

  if (error) {
    console.error('[SWEET CONTROL ERROR]: Fallo al consultar ledger histórico de insumo:', error.message);
    throw new Error(error.message);
  }
  return data || [];
};
/* [END OF MODIFICATION]: Abstracción de red y contratos para el módulo de insumos completada */