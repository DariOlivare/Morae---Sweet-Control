/* [FILE]: src/features/analisis/utils/colorPorCategoria.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — función pura nueva
*/
/**
 * Asigna un color estable de COLORES_ACENTO (gama de marca ya usada
 * en RecetaCard/WizardDrawer para el acento por receta) a cada
 * categoría, por índice fijo — no aleatorio, así la categoría
 * "Tortas" siempre tiene el mismo color en cada render/sesión.
 * tokens.css NO tiene una gama enumerable (son tokens semánticos
 * únicos: vino, terracota, warning...) — COLORES_ACENTO es la fuente
 * correcta para variedad cromática de marca.
 */
import { COLORES_ACENTO, CATEGORIAS_RECETA } from '@/features/recetario';

const CATS_SIN_TODOS = CATEGORIAS_RECETA.filter(c => c !== 'Todos');

export const colorPorCategoria = (categoria) => {
  const index = CATS_SIN_TODOS.indexOf(categoria);
  return index >= 0 ? COLORES_ACENTO[index % COLORES_ACENTO.length] : 'var(--morae-terracota)';
};
/* [END OF MODIFICATION]: colorPorCategoria.js — nuevo módulo, mapeo estable categoría→color */