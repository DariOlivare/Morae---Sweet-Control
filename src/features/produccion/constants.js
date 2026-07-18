/* [FILE]: src/features/produccion/constants.js
   [ROLE_STATE]: Frontend Architect
   [SKILL_ACTIVO]: Ninguno — constantes puras, sin lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Fuente de verdad para M05. Todos los estados,
 *    colores y umbrales de negocio centralizados aquí.
 *    Importar desde @/features/produccion, nunca directo.
 * ------------------------------------------------------------
 */

export const ESTADOS_LOTE = {
  SIN_VENTAS:    'sin_ventas',
  VENTA_PARCIAL: 'venta_parcial',
  VENDIDO:       'vendido',
  VENCIDO:       'vencido',
  PERDIDA_TOTAL: 'perdida_total',
  REINCORPORADO: 'reincorporado',
};

export const ESTADO_CONFIG = {
  sin_ventas:    { label: 'Sin ventas',     color: '#F59E0B', bg: 'bg-amber-50',   border: 'border-amber-300',  texto: 'text-amber-700' },
  venta_parcial: { label: 'Venta parcial',  color: '#3B82F6', bg: 'bg-blue-50',    border: 'border-blue-300',   texto: 'text-blue-700'  },
  vendido:       { label: 'Vendido',        color: '#10B981', bg: 'bg-emerald-50', border: 'border-emerald-300', texto: 'text-emerald-700' },
  vencido:       { label: 'Vencido',        color: '#EF4444', bg: 'bg-red-50',     border: 'border-red-300',    texto: 'text-red-700'   },
  perdida_total: { label: 'Pérdida total',  color: '#7F1D1D', bg: 'bg-red-100',    border: 'border-red-400',    texto: 'text-red-900'   },
  reincorporado: { label: 'Reincorporado',  color: '#C18276', bg: 'bg-[#C18276]/10', border: 'border-[#C18276]/40', texto: 'text-[#4A1521]' },
};

export const MODO_PRECIO = {
  PORCENTAJE: 'porcentaje',
  EXACTO:     'exacto',
};

// Umbral: si vendiste menos de este % en un lote vencido → pérdida crítica
export const UMBRAL_PERDIDA_CRITICA = 30;

// Máximo de simulaciones guardadas en localStorage
export const MAX_SIMULACIONES = 10;
export const STORAGE_KEY_SIMULACIONES = 'morae_simulaciones_v1';

/** Registros por página en los grids de Producción activa / Historial */
export const TAMANO_PAGINA_LOTES = 9;

/** Cantidad de lotes en el preview "En vitrina" de TabCalculadora — fijo, sin paginación real */
export const TAMANO_PREVIEW_LOTES_ACTIVOS = 5;

export const FILTROS_LOTE = [
  { value: 'todos',        label: 'Todos'          },
  { value: 'sin_ventas',   label: 'Sin ventas'     },
  { value: 'venta_parcial',label: 'Venta parcial'  },
  { value: 'vendido',      label: 'Vendido'        },
  { value: 'vencido',      label: 'Vencido'        },
  { value: 'perdida_total',label: 'Pérdida total'  },
  { value: 'reincorporado',label: 'Reincorporado'  },
];

/* [END OF MODIFICATION]: Constantes M05 — estados, colores Morae,
   umbrales de negocio y claves de localStorage centralizados. */