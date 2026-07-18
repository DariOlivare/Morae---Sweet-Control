/* [FILE]: src/features/recetario/utils/proyeccionVenta.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de SimularModal.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module recetario/utils/proyeccionVenta
 * @description Calcula precio de venta, ganancia por unidad y totales
 * proyectados a partir del costo unitario base, el margen de ganancia
 * elegido, y la cantidad simulada. Extraída de SimularModal.jsx — antes
 * vivía como 4 constantes calculadas inline en el cuerpo del componente.
 */

/**
 * @param {object} params
 * @param {number} params.costoUnitarioBase
 * @param {number} params.margenGanancia - 0-90, porcentaje
 * @param {number} params.cantidadNum
 * @returns {{precioVentaUnitario: number, gananciaPorUnidad: number, precioVentaTotal: number, gananciaTotalProyec: number}}
 */
export const calcularProyeccionVenta = ({ costoUnitarioBase, margenGanancia, cantidadNum }) => {
  const precioVentaUnitario = margenGanancia < 100
    ? costoUnitarioBase / (1 - margenGanancia / 100)
    : 0;
  const gananciaPorUnidad = precioVentaUnitario - costoUnitarioBase;

  return {
    precioVentaUnitario,
    gananciaPorUnidad,
    precioVentaTotal:    precioVentaUnitario * cantidadNum,
    gananciaTotalProyec: gananciaPorUnidad * cantidadNum,
  };
};
/* [END OF MODIFICATION]: proyeccionVenta.js — nuevo módulo de función
   pura extraída de SimularModal.jsx. Misma fórmula exacta (margen sobre
   precio de venta, no sobre costo — margenGanancia < 100 evita
   división por cero/negativo). */