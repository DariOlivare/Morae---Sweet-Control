/* [FILE]: src/features/almacen/utils/costoUnitarioInsumo.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoCard.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module almacen/utils/costoUnitarioInsumo
 * @description Calcula el costo unitario cacheado de un insumo
 * (costo_total / cantidad_comprada), con guarda contra división por
 * cero cuando el insumo está agotado. Extraída de InsumoCard.jsx.
 */

/**
 * @param {object} insumo
 * @param {number} insumo.cantidad_comprada
 * @param {number} insumo.costo_total
 * @returns {number} costo unitario, o 0 si cantidad_comprada <= 0
 */
export const calcularCostoUnitarioInsumo = (insumo) =>
  insumo.cantidad_comprada > 0
    ? insumo.costo_total / insumo.cantidad_comprada
    : 0;
/* [END OF MODIFICATION]: costoUnitarioInsumo.js — nuevo módulo de
   función pura extraída de InsumoCard.jsx. Misma guarda exacta contra
   división por cero (insumo agotado). */