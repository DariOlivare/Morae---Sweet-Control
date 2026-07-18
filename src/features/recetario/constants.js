/* [FILE]: src/features/recetario/constants.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: BugFix — cross-save: TAMANO_PAGINA_RECETARIO no se guardó en el archivo real
*/
export const BORRADOR_KEY = 'morae_receta_borrador';

/** Taxonomía de filtro para el generador de ideas IA (DT-16 Inspiración).
 *  [HEURÍSTICA] — valores iniciales curados, ampliables sin romper nada
 *  (son solo strings comparados por igualdad, no un enum de DB). */
export const TEMPORADAS_INSPIRACION = ['Verano', 'Invierno', 'Todo el año'];
export const DIFICULTADES_INSPIRACION = ['Fácil', 'Media', 'Avanzada'];
export const OCASIONES_INSPIRACION = ['Diario', 'Fiesta', 'Regalo'];

export const CATEGORIAS_RECETA = [
  'Todos', 'Repostería', 'Gelatinas', 'Mini Donas',
  'Postres Fríos', 'Tortas', 'Otros',
];

export const ICONOS_RECETAS = [
  { emoji: '🍰', label: 'Torta' },
  { emoji: '🎂', label: 'Pastel' },
  { emoji: '🧁', label: 'Cupcake' },
  { emoji: '🍮', label: 'Flan' },
  { emoji: '🫙', label: 'Gelatina' },
  { emoji: '🧊', label: 'Postre frío' },
  { emoji: '🍡', label: 'Pincho' },
  { emoji: '🍩', label: 'Dona' },
  { emoji: '🍨', label: 'Helado' },
  { emoji: '🍦', label: 'Soft' },
  { emoji: '🥧', label: 'Pay' },
  { emoji: '🍫', label: 'Chocolate' },
  { emoji: '🫐', label: 'Moras' },
  { emoji: '🍓', label: 'Fresa' },
  { emoji: '🍋', label: 'Limón' },
  { emoji: '🥥', label: 'Coco' },
  { emoji: '🍌', label: 'Banano' },
  { emoji: '🍯', label: 'Miel' },
];

export const PRESENTACIONES = [
  { value: 'tarrina',    label: 'Tarrina',    svg: '🫙' },
  { value: 'bolsa',      label: 'Bolsa',      svg: '🛍️' },
  { value: 'caja',       label: 'Caja',       svg: '📦' },
  { value: 'tarro',      label: 'Tarro',      svg: '🪣' },
  { value: 'bandeja',    label: 'Bandeja',    svg: '🍽️' },
  { value: 'copa',       label: 'Copa',       svg: '🥂' },
  { value: 'sin_envase', label: 'Sin envase', svg: '✦' },
];

export const COLORES_ACENTO = [
  '#C18276', '#4A1521', '#8B5E3C', '#D4956A',
  '#7A9E7E', '#5B7FA6', '#9B7BB8', '#C9A84C',
];

export const FORM_INICIAL = {
  nombre:           '',
  icono:            '🍰',
  colorAcento:      '#C18276',
  tipoPresentacion: 'sin_envase',
  categoria:        'Repostería',
  cantidadBase:     '',
  preparacion:      '',
  ingredientes:     [],
};

/**
 * Registros por página en el grid de Recetario. Cards más altas que
 * las de Almacén (layout lg:grid-cols-2) — página más pequeña para
 * no generar scroll excesivo por carga.
 */
export const TAMANO_PAGINA_RECETARIO = 4;

/** Límites de la Edge Function sugerir_ideas_receta — deben coincidir
 *  exactamente con CANTIDAD_IDEAS_MIN/MAX en supabase/functions/sugerir_ideas_receta/index.ts */
export const CANTIDAD_IDEAS_MIN = 1;
export const CANTIDAD_IDEAS_MAX = 5;
export const CANTIDAD_IDEAS_DEFAULT = 3;
/* [END OF MODIFICATION]: TAMANO_PAGINA_RECETARIO — export faltante agregado */