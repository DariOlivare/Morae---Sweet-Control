/* [FILE]: src/services/iaService.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-16 "Inspiración": agrega sugerirIdeasReceta, mismo patrón que sugerirPreparacionIA
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Capa de abstracción para la Edge Function de IA.
 * Ningún componente llama a supabase.functions.invoke directamente —
 * mismo principio que recetasService.js (aislar la red del componente).
 * 🔐 NOTA BACKEND: supabase.functions.invoke ya adjunta el JWT de la
 * sesión activa automáticamente (a diferencia del workaround BK-01,
 * aquí SÍ funciona el cliente estándar porque no hay problema de lock
 * contention — esa es una limitación específica de supabase.rpc()/from(),
 * no de functions.invoke()).
 * ------------------------------------------------------------
 */
import { supabase } from '../backend/supabaseClient';

/**
 * Solicita a la IA una sugerencia de pasos de preparación.
 * @param {object} params
 * @param {string} params.nombre
 * @param {string} [params.categoria]
 * @param {string} [params.tipoPresentacion]
 * @param {Array<{nombre: string, cantidad_requerida: number|string, unidad_medida: string}>} params.ingredientes
 * @returns {Promise<string[]>} array de pasos sugeridos
 * @throws {Error} con mensaje traducido para el usuario final
 */
export const sugerirPreparacionIA = async ({ nombre, categoria, tipoPresentacion, ingredientes }) => {
  const { data, error } = await supabase.functions.invoke('sugerir_preparacion', {
    body: { nombre, categoria, tipoPresentacion, ingredientes },
  });

  if (error) {
    // supabase.functions.invoke encapsula errores HTTP en error.message,
    // pero el cuerpo real del error (nuestro JSON estructurado) puede
    // venir en error.context — intentamos extraerlo para dar mensajes útiles.
    let codigoError = null;
    try {
      const body = await error.context?.json?.();
      codigoError = body?.error;
    } catch { /* si no se puede parsear, seguimos con el mensaje genérico */ }

    const mensajes = {
      NOMBRE_INVALIDO:        'El nombre de la receta es muy corto para generar sugerencias.',
      SIN_INGREDIENTES:       'Agrega al menos un ingrediente antes de pedir sugerencias.',
      SERVICIO_NO_CONFIGURADO:'El servicio de IA no está disponible en este momento.',
      ERROR_PROVEEDOR_IA:     'No se pudo generar la sugerencia. Intenta nuevamente en unos segundos.',
      RESPUESTA_VACIA:        'La IA no generó ninguna respuesta. Intenta de nuevo.',
      FORMATO_INVALIDO:       'La respuesta de la IA no tuvo el formato esperado.',
      SIN_PASOS_GENERADOS:    'No se generaron pasos. Intenta reformular o intenta de nuevo.',
    };

    throw new Error(mensajes[codigoError] || 'Error al conectar con el servicio de IA.');
  }

  if (!Array.isArray(data?.pasos) || data.pasos.length === 0) {
    throw new Error('La IA no devolvió pasos válidos.');
  }

  return data.pasos;
};

/**
 * Solicita a la IA una o más ideas de recetas nuevas, según filtros opcionales.
 * @param {object} params
 * @param {number} params.cantidadIdeas - entre CANTIDAD_IDEAS_MIN y CANTIDAD_IDEAS_MAX
 * @param {string} [params.categoria]
 * @param {string} [params.temporada]
 * @param {string} [params.dificultad]
 * @param {string} [params.ocasion]
 * @param {string} [params.directivaLibre]
 * @returns {Promise<Array<{nombre: string, categoria: string, descripcion: string, ingredientes_sugeridos: string[]}>>}
 * @throws {Error} con mensaje traducido para el usuario final
 */
export const sugerirIdeasReceta = async ({
  cantidadIdeas, categoria, temporada, dificultad, ocasion,
}) => {
  const { data, error } = await supabase.functions.invoke('sugerir_ideas_receta', {
    body: {
      cantidad_ideas: cantidadIdeas,
      categoria:      categoria || undefined,
      temporada:      temporada || undefined,
      dificultad:     dificultad || undefined,
      ocasion:        ocasion || undefined,
    },
  });

  if (error) {
    let codigoError = null;
    try {
      const body = await error.context?.json?.();
      codigoError = body?.error;
    } catch { /* si no se puede parsear, seguimos con el mensaje genérico */ }

    const mensajes = {
      CANTIDAD_INVALIDA:       'La cantidad de ideas debe estar entre 1 y 5.',
      SERVICIO_NO_CONFIGURADO:'El servicio de IA no está disponible en este momento.',
      ERROR_PROVEEDOR_IA:     'No se pudieron generar ideas. Intenta nuevamente en unos segundos.',
      RESPUESTA_VACIA:        'La IA no generó ninguna respuesta. Intenta de nuevo.',
      FORMATO_INVALIDO:       'La respuesta de la IA no tuvo el formato esperado.',
      SIN_IDEAS_GENERADAS:    'No se generaron ideas válidas. Intenta con otros filtros.',
    };

    throw new Error(mensajes[codigoError] || 'Error al conectar con el servicio de IA.');
  }

  if (!Array.isArray(data?.ideas) || data.ideas.length === 0) {
    throw new Error('La IA no devolvió ideas válidas.');
  }

  return data.ideas;
};

/**
 * Genera una imagen de presentación para una idea de receta, bajo
 * demanda (1 llamada por vista previa abierta — nunca en lote).
 * @param {object} params
 * @param {string} params.nombre
 * @param {string} [params.categoria]
 * @param {string} [params.descripcion]
 * @returns {Promise<string>} data URL (data:image/jpeg;base64,...) lista para <img src>
 * @throws {Error} con mensaje traducido
 */
export const generarImagenReceta = async ({ nombre, categoria, descripcion }) => {
  const { data, error } = await supabase.functions.invoke('generar_imagen_receta', {
    body: { nombre, categoria, descripcion },
  });

  if (error) {
    throw new Error('No se pudo generar la imagen de presentación.');
  }
  if (!data?.imagen_data_url) {
    throw new Error('El servicio de imágenes no devolvió un resultado válido.');
  }
  return data.imagen_data_url;
};

/**
 * Solicita a la IA un resumen ejecutivo del análisis de datos.
 * SIN texto libre del usuario — solo números ya calculados por
 * obtener_analisis_ejecutivo (mismo criterio que DT-16 Inspiración).
 * @param {object} datosResumen - { rango_texto, financiero, financiero_previo, top_recetas_rentables, top_recetas_producidas, mix_categoria, alertas_inventario }
 * @returns {Promise<string>} resumen en español
 */
export const generarInsightAnalisis = async (datosResumen) => {
  const { data, error } = await supabase.functions.invoke('generar_insight_analisis', {
    body: datosResumen,
  });

  if (error) {
    let codigoError = null;
    try {
      const body = await error.context?.json?.();
      codigoError = body?.error;
    } catch { /* mensaje genérico si no se puede parsear */ }

    const mensajes = {
      DATOS_INSUFICIENTES:     'No hay suficientes datos en este rango para generar un análisis.',
      SERVICIO_NO_CONFIGURADO: 'El servicio de IA no está disponible en este momento.',
      ERROR_PROVEEDOR_IA:      'No se pudo generar el análisis. Intenta nuevamente en unos segundos.',
      RESPUESTA_VACIA:         'La IA no generó ninguna respuesta. Intenta de nuevo.',
      FORMATO_INVALIDO:        'La respuesta de la IA no tuvo el formato esperado.',
      SIN_RESUMEN_GENERADO:    'No se generó un resumen. Intenta de nuevo.',
    };

    throw new Error(mensajes[codigoError] || 'Error al conectar con el servicio de IA.');
  }

  if (!data?.resumen) throw new Error('La IA no devolvió un resumen válido.');
  return data.resumen;
};
/* [END OF MODIFICATION]: iaService.js — agrega generarInsightAnalisis, mismo criterio de manejo de errores que sugerirPreparacionIA */