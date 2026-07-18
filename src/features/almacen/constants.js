/* [FILE]: src/features/almacen/constants.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — archivo reconstruido completo tras sobrescritura accidental tirando ROLES_EDITAN_FINANCIEROS y el resto de exports
*/
/**
 * @module almacen/constants
 * @description Valores fijos del módulo de almacén de insumos.
 * Un solo lugar para cambiar umbrales de negocio o catálogos de UI.
 */

/** Días sin compra nueva antes de activar la alerta de inactividad */
export const DIAS_ALERTA_INACTIVIDAD = 30;

/**
 * Registros por página en el grid de Almacén. Debe coincidir con el
 * default de p_tamano_pagina en obtener_insumos_paginado (backend) —
 * si cambias uno, cambia el otro para consistencia, aunque el backend
 * también acepta el valor explícito por parámetro en cada llamada.
 */
export const TAMANO_PAGINA_ALMACEN = 9;

/** Categorías canónicas del almacén — deben coincidir con el CHECK de DB */
export const CATEGORIAS = [
  'Todos',
  'Repostería',
  'Lácteos',
  'Frutas',
  'Empaques',
  'Decoración',
  'Otros',
];

/** Unidades de medida disponibles en el formulario */
export const UNIDADES_MEDIDA = [
  { value: 'g',  label: 'Gramos (g)' },
  { value: 'ml', label: 'Mililitros (ml)' },
  { value: 'un', label: 'Unidades (un)' },
];

/** Catálogo de íconos disponibles en la cinta del formulario */
export const ICONOS_CINTA = [
  { emoji: '🍮', label: 'Postre' },
  { emoji: '🥛', label: 'Lácteo' },
  { emoji: '🍓', label: 'Fruta' },
  { emoji: '🥚', label: 'Huevo' },
  { emoji: '🍫', label: 'Chocolate' },
  { emoji: '📦', label: 'Empaque' },
  { emoji: '🍋', label: 'Cítrico' },
  { emoji: '🧈', label: 'Grasa' },
  { emoji: '🌾', label: 'Harina' },
  { emoji: '🍯', label: 'Miel' },
  { emoji: '🧂', label: 'Sal' },
  { emoji: '🫙', label: 'Conserva' },
  { emoji: '🍵', label: 'Infusión' },
  { emoji: '🫐', label: 'Mora' },
  { emoji: '🥥', label: 'Coco' },
  { emoji: '🍌', label: 'Banano' },
  { emoji: '🥜', label: 'Nuez' },
  { emoji: '🍰', label: 'Torta' },
];

/**
 * Mapa ícono → categoría sugerida automáticamente.
 * No bloquea la edición manual posterior.
 */
export const ICONO_CATEGORIA_MAP = {
  '🍮': 'Repostería',
  '🥛': 'Lácteos',
  '🍓': 'Frutas',
  '🥚': 'Repostería',
  '🍫': 'Repostería',
  '📦': 'Empaques',
  '🍋': 'Frutas',
  '🧈': 'Lácteos',
  '🌾': 'Repostería',
  '🍯': 'Repostería',
  '🧂': 'Otros',
  '🫙': 'Empaques',
  '🍵': 'Otros',
  '🫐': 'Frutas',
  '🥥': 'Frutas',
  '🍌': 'Frutas',
  '🥜': 'Otros',
  '🍰': 'Repostería',
};

/** Estado inicial del formulario — reutilizable en reset y modo creación */
export const FORM_INICIAL = {
  id:               null,
  nombre:           '',
  unidad_medida:    'g',
  icono:            '🍮',
  cantidad_comprada: '',
  costo_total:      '',
  categoria:        'Repostería',
  _categoriaWarning: false,
};

/** Umbral de similitud Levenshtein para activar aviso de duplicado */
export const SIMILITUD_TYPO_THRESHOLD = 0.72;

/**
 * Roles habilitados para editar cantidad_comprada/costo_total de un
 * insumo YA EXISTENTE (modo edición). Debe coincidir exactamente con el
 * chequeo de fn_proteger_financieros_edicion en backend — ver
 * DT-ORDEN-TRIGGERS-PRECIO en SNAPSHOT_BACKEND_LOG. unidad_medida queda
 * fuera de esta lista a propósito: sigue bloqueada SIEMPRE, para
 * cualquier rol, es regla de coherencia de datos, no de permisos.
 */
export const ROLES_EDITAN_FINANCIEROS = ['admin', 'operador'];

/**
 * Roles habilitados para marcar un insumo como "revisado" (RevisionModal
 * → handleMarcarRevision → marcar_revision_insumo). Coincide exactamente
 * con la guarda de rol agregada en el backend — visor excluido. Mismo
 * patrón que ROLES_PUEDEN_RESOLVER en LoteCard.jsx.
 */
export const ROLES_PUEDEN_REVISAR = ['admin', 'operador'];

/**
 * Roles habilitados para corregir costo/cantidad de un insumo ya
 * existente vía capa de ajuste compensatoria (DT-EDICION-COSTO-PENDIENTE).
 * Deliberadamente MÁS RESTRICTIVO que ROLES_EDITAN_FINANCIEROS (que
 * incluye admin+operador para creación de compras nuevas) — la
 * corrección retroactiva de una capa ya existente es de mayor riesgo
 * y queda exclusiva de admin. Debe coincidir exactamente con el chequeo
 * de rol en la futura RPC corregir_costo_insumo (pendiente de diseño
 * backend) — mismo patrón que ROLES_PUEDEN_REVISAR.
 */
export const ROLES_CORRIGEN_COSTO = ['admin'];
/* [END OF MODIFICATION]: Archivo reconstruido completo — recupera
   DIAS_ALERTA_INACTIVIDAD, CATEGORIAS, UNIDADES_MEDIDA, ICONOS_CINTA,
   ICONO_CATEGORIA_MAP, FORM_INICIAL, SIMILITUD_TYPO_THRESHOLD,
   ROLES_EDITAN_FINANCIEROS (perdidos en la sobrescritura accidental) +
   agrega ROLES_PUEDEN_REVISAR nueva al final. */