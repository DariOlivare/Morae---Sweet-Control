/* [FILE]: src/features/almacen/utils/completitudInsumo.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoDrawer.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module almacen/utils/completitudInsumo
 * @description Calcula el porcentaje de completitud del formulario de
 * registro de un insumo nuevo (barra visual en BloqueCantidadCosto).
 * Extraída de InsumoDrawer.jsx — antes vivía como cálculo inline al
 * inicio del componente. Mismo criterio que antiTypoInsumo.js: función
 * pura, sin JSX, testeable sin montar el drawer completo.
 */

/**
 * @param {object} form
 * @param {string} form.nombre
 * @param {string|number} form.cantidad_comprada
 * @param {string|number} form.costo_total
 * @returns {number} porcentaje 0-100 (0, 33, 67, o 100 — 3 campos evaluados)
 */
export const calcularCompletitudInsumo = (form) => {
  const filled = [
    form.nombre.trim().length >= 3,
    form.cantidad_comprada && parseFloat(form.cantidad_comprada) > 0,
    form.costo_total && parseFloat(form.costo_total) > 0,
  ].filter(Boolean).length;
  return Math.round((filled / 3) * 100);
};
/* [END OF MODIFICATION]: completitudInsumo.js — nuevo módulo de función
   pura extraída de InsumoDrawer.jsx. Mismo cálculo exacto (3 campos,
   redondeo a entero). */