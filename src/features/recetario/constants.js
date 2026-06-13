/* [FILE]: src/features/recetario/constants.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module recetario/constants
 * @description Valores fijos del módulo Recetario Maestro.
 */

export const BORRADOR_KEY = 'morae_receta_borrador';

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
/* [END OF MODIFICATION]: Constantes del módulo recetario centralizadas */