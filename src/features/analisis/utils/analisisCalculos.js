/* [FILE]: src/features/analisis/utils/analisisCalculos.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — función pura nueva, mismo criterio que calcularProyeccionVenta.js
*/
/**
 * @param {number} actual
 * @param {number|null|undefined} previo
 * @returns {number|null} porcentaje de cambio, o null si no hay base
 *   de comparación (previo es 0, null o undefined) — evita división
 *   por cero y evita mostrar un falso "+100%"/Infinity.
 */
export const calcularDeltaPorcentual = (actual, previo) => {
  if (previo === null || previo === undefined || previo === 0) return null;
  return Math.round(((actual - previo) / previo) * 1000) / 10; // 1 decimal
};
/* [END OF MODIFICATION]: analisisCalculos.js — nuevo módulo, función pura testeable */