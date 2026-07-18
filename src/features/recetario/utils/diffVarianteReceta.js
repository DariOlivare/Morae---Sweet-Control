/* [FILE]: src/features/recetario/utils/diffVarianteReceta.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo módulo, función pura para DT-VARIANTE-RECETA-INCOMPLETA
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Función pura de diffing — sin React, sin estado.
 *    Compara el snapshot de ingredientes cargado al abrir el modo
 *    edición contra el estado actual del formulario. Mismo patrón ya
 *    aplicado en antiTypoInsumo.js: extraída para ser testeable sin
 *    mockear React.
 *
 *    Detecta 3 tipos de cambio real: ingrediente agregado, eliminado,
 *    o cantidad modificada. Epsilon evita falsos positivos por ruido
 *    de punto flotante (ej. 200.0000001 vs 200).
 * ------------------------------------------------------------
 */
const EPSILON = 0.0001;

/**
 * @param {Array<{insumo_id:string, cantidad_requerida:number|string}>} original
 * @param {Array<{insumo_id:string, cantidad_requerida:number|string}>} actual
 * @returns {boolean} true si hay una diferencia real de ingredientes
 */
export const hayDiferenciaIngredientes = (original = [], actual = []) => {
  if (original.length !== actual.length) return true;

  const mapaOriginal = new Map(
    original.map(ing => [ing.insumo_id, parseFloat(ing.cantidad_requerida) || 0])
  );

  for (const ing of actual) {
    const cantidadOriginal = mapaOriginal.get(ing.insumo_id);
    // Ingrediente nuevo — no existía en el snapshot original
    if (cantidadOriginal === undefined) return true;

    const cantidadActual = parseFloat(ing.cantidad_requerida) || 0;
    if (Math.abs(cantidadActual - cantidadOriginal) > EPSILON) return true;
  }

  return false;
};
/* [END OF MODIFICATION]: diffVarianteReceta.js — función pura nueva,
   sin dependencias de React. Base de hayVarianteDetectada en el hook. */