/* [FILE]: src/features/analisis/utils/rangoFechas.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — función pura, testeable, mismo criterio que calcularProyeccionVenta.js
*/
/**
 * Convierte un preset de rango ('7d'/'30d'/'90d'/'mes'/'custom') en
 * fechas concretas ISO (yyyy-mm-dd), listas para enviar a la RPC.
 * 'custom' ignora los presets y usa fechaDesde/fechaHasta directas.
 *
 * @param {string} preset
 * @param {{desde?: string, hasta?: string}} [custom]
 * @returns {{desde: string, hasta: string}}
 */
export const calcularRangoFechas = (preset, custom = {}) => {
  const hoy = new Date();
  const hasta = hoy.toISOString().split('T')[0];

  if (preset === 'custom') {
    return { desde: custom.desde || hasta, hasta: custom.hasta || hasta };
  }

  if (preset === 'mes') {
    const primerDia = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    return { desde: primerDia.toISOString().split('T')[0], hasta };
  }

  const dias = { '7d': 7, '30d': 30, '90d': 90 }[preset] ?? 30;
  const desdeDate = new Date(hoy);
  desdeDate.setDate(desdeDate.getDate() - (dias - 1));
  return { desde: desdeDate.toISOString().split('T')[0], hasta };
};
/* [END OF MODIFICATION]: rangoFechas.js — nuevo módulo de función pura */