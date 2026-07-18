/* [FILE]: src/features/analisis/constants.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — agrega catálogo de vistas del gráfico
*/
export const RANGO_PRESETS = [
  { value: '7d',   label: '7 días',  dias: 7   },
  { value: '30d',  label: '30 días', dias: 30  },
  { value: '90d',  label: '90 días', dias: 90  },
  { value: 'mes',  label: 'Este mes' },
  { value: 'custom', label: 'Personalizado' },
];

export const RANGO_DEFAULT = '30d';

export const VISTAS_GRAFICO = [
  { value: 'barras', label: 'Barras' },
  { value: 'linea',  label: 'Línea' },
  { value: 'tabla',  label: 'Tabla' },
];

export const VISTA_GRAFICO_DEFAULT = 'barras';

/**
 * Umbral de tendencia (%) por debajo del cual una receta se marca
 * como "en riesgo" en Top Recetas. [HEURÍSTICA] — primera
 * aproximación razonable (caída de un tercio o más); ajustar si en
 * la práctica resulta muy sensible o muy laxo.
 */
export const UMBRAL_TENDENCIA_RIESGO = -30;

/** Clave de localStorage para persistir filtros del dashboard — mismo
 *  criterio que sc_active_module (App.jsx) y STORAGE_KEY_SIMULACIONES
 *  (produccion/constants.js). */
export const ANALISIS_FILTROS_KEY = 'sc_analisis_filtros_v1';
/* [END OF MODIFICATION]: constants.js — agrega VISTAS_GRAFICO/VISTA_GRAFICO_DEFAULT */