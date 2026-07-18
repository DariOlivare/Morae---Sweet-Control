/* [FILE]: src/features/recetario/utils/wizardIngredientes.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de useRecetaWizard.js (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module recetario/utils/wizardIngredientes
 * @description Funciones puras de manipulación del array de
 * ingredientes del wizard de recetas. Extraídas de useRecetaWizard.js
 * — antes vivían como lógica inline dentro de `setForm(prev => ...)`.
 * Reciben el array actual y los parámetros explícitos, sin closure
 * sobre `setForm` — mismo criterio ya aplicado en filtrarLotesPorEstado
 * (useLotes.js) y antiTypoInsumo.js.
 */

/**
 * Agrega un insumo como nuevo ingrediente, si no está ya agregado.
 * @param {Array} ingredientesActuales
 * @param {object} insumo - { id, nombre, icono, unidad_medida, cantidad_comprada }
 * @returns {Array} nuevo array (no muta el original); el mismo array
 *   sin cambios si el insumo ya estaba agregado
 */
export const agregarIngrediente = (ingredientesActuales, insumo) => {
  if (ingredientesActuales.find(i => i.insumo_id === insumo.id)) return ingredientesActuales;
  return [...ingredientesActuales, {
    insumo_id:          insumo.id,
    nombre:             insumo.nombre,
    icono:              insumo.icono,
    unidad_medida:      insumo.unidad_medida,
    cantidad_requerida: '',
    stock_disponible:   insumo.cantidad_comprada,
  }];
};

/**
 * Actualiza la cantidad_requerida de un ingrediente ya agregado.
 * @param {Array} ingredientesActuales
 * @param {string} insumoId
 * @param {string|number} valor
 * @returns {Array} nuevo array (no muta el original)
 */
export const actualizarCantidadIngrediente = (ingredientesActuales, insumoId, valor) =>
  ingredientesActuales.map(i =>
    i.insumo_id === insumoId ? { ...i, cantidad_requerida: valor } : i);

/**
 * Elimina un ingrediente del array por insumo_id.
 * @param {Array} ingredientesActuales
 * @param {string} insumoId
 * @returns {Array} nuevo array (no muta el original)
 */
export const eliminarIngrediente = (ingredientesActuales, insumoId) =>
  ingredientesActuales.filter(i => i.insumo_id !== insumoId);

/**
 * Normaliza las filas de fetchIngredientesReceta (forma anidada,
 * fila.insumos.X) a la forma plana que usa el wizard de recetas
 * (mismo shape que produce agregarIngrediente). Distinta de
 * normalizarIngredientesBase (useSimulador.js) solo en los nombres
 * de campo de salida — cada consumidor tiene su propio contrato.
 *
 * @param {Array<{cantidad_requerida:number, insumos:object|null}>} filas
 * @returns {Array} filas con insumos:null se DESCARTAN (insumo soft-
 *   deleted) en vez de lanzar — a diferencia de normalizarIngredientesBase,
 *   aquí sí conviene ser tolerante porque el wizard necesita poder
 *   abrir en edición aunque un ingrediente histórico ya no exista.
 */
export const normalizarIngredientesEdicion = (filas) =>
  filas
    .filter(fila => fila.insumos !== null)
    .map(fila => ({
      insumo_id:          fila.insumos.id,
      nombre:             fila.insumos.nombre,
      icono:              fila.insumos.icono,
      unidad_medida:      fila.insumos.unidad_medida,
      cantidad_requerida: fila.cantidad_requerida,
      stock_disponible:   fila.insumos.cantidad_comprada,
    }));

/* [END OF MODIFICATION]: wizardIngredientes.js — nuevo módulo de
   funciones puras extraídas de useRecetaWizard.js. Comportamiento
   observable idéntico al bloque original dentro de setForm(). */