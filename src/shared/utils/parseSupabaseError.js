/* [FILE]: src/shared/utils/parseSupabaseError.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: BugFix — remueve dominio 'almacen' (mensajes dependen de la acción, no del código; ver useInsumos.js)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Traduce prefijos de error de RPCs de Postgres
 *    (RAISE EXCEPTION 'CODIGO: mensaje') a texto legible para
 *    toast.error(). Función pura, sin red.
 *
 * 🔐 NOTA BACKEND: Cubre SOLO 'recetario' y 'producción' — verificado
 *    contra pg_get_functiondef real de las 9 RPCs de esos dominios.
 *    'almacen' se intentó agregar y se revirtió: ahí el mismo código
 *    (PERMISO_DENEGADO, INSUMO_NO_ENCONTRADO) tiene mensaje distinto
 *    según la ACCIÓN que falla (dar de baja vs corregir costo), no
 *    solo según el código — un diccionario plano por dominio no puede
 *    representarlo sin perder precisión. useInsumos.js mantiene su
 *    traducción inline original, ya testeada.
 *
 *    RECETARIO: todas sus funciones de escritura usan prefijo CODIGO:
 *    consistente (PERMISO_DENEGADO, VALIDATION_ERROR, REF_ERROR,
 *    DUPLICATE_ERROR, RECETA_NO_ENCONTRADA, CANTIDAD_INVALIDA).
 *
 *    PRODUCCIÓN: solo resolver_lote_vencido tiene prefijo
 *    (PERMISO_DENEGADO). El resto lanza texto plano ya redactado en
 *    español útil — por eso fallbackRaw=true: sin código conocido se
 *    muestra el mensaje crudo, nunca un genérico que ocultaría detalle
 *    real (ej. "Solo quedan 3 unidades disponibles").
 * ------------------------------------------------------------
 */

const MENSAJES_POR_DOMINIO = {
  recetario: {
    PERMISO_DENEGADO:     'No tienes permisos para modificar el recetario.',
    VALIDATION_ERROR:     'Revisa los datos de la receta: hay un campo inválido o incompleto.',
    REF_ERROR:            'Uno de los ingredientes seleccionados ya no existe.',
    DUPLICATE_ERROR:      'Ya existe una receta activa con ese nombre.',
    RECETA_NO_ENCONTRADA: 'La receta no existe o fue dada de baja.',
    CANTIDAD_INVALIDA:    'La cantidad objetivo debe ser mayor a cero.',
  },
  produccion: {
    PERMISO_DENEGADO: 'Solo administradores u operadores pueden resolver lotes vencidos.',
  },
};

const MENSAJE_GENERICO_POR_DOMINIO = {
  recetario: 'Ocurrió un error al procesar la operación en el recetario.',
};

/** Dominios donde, sin código conocido, se prefiere el mensaje crudo
 *  (ya redactado en español útil) en vez de un genérico. */
const DOMINIOS_FALLBACK_RAW = new Set(['produccion']);

/**
 * @param {string} rawMessage
 * @param {'recetario'|'produccion'} dominio
 * @returns {string}
 */
export const parseSupabaseError = (rawMessage, dominio) => {
  if (!rawMessage) {
    return MENSAJE_GENERICO_POR_DOMINIO[dominio] || 'Ocurrió un error inesperado.';
  }

  const diccionario = MENSAJES_POR_DOMINIO[dominio];
  if (!diccionario) return rawMessage;

  for (const [codigo, mensaje] of Object.entries(diccionario)) {
    if (rawMessage.includes(codigo)) return mensaje;
  }

  if (DOMINIOS_FALLBACK_RAW.has(dominio)) return rawMessage;

  return MENSAJE_GENERICO_POR_DOMINIO[dominio] || rawMessage;
};
/* [END OF MODIFICATION]: parseSupabaseError.js — dominio 'almacen'
   eliminado por completo (mensajes dependen de acción, no de código;
   ver useInsumos.js para la lógica correcta ahí). Solo 'recetario' y
   'producción' quedan cubiertos. */