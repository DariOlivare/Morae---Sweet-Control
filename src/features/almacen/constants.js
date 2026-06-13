/* [FILE]: src/features/almacen/constants.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module almacen/constants
 * @description Valores fijos del módulo de almacén de insumos.
 * Un solo lugar para cambiar umbrales de negocio o catálogos de UI.
 */

/** Días sin compra nueva antes de activar la alerta de inactividad */
export const DIAS_ALERTA_INACTIVIDAD = 30;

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
/* [END OF MODIFICATION]: Constantes del módulo almacén centralizadas */