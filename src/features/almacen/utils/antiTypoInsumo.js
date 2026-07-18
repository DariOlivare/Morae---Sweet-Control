/* [FILE]: src/features/almacen/utils/antiTypoInsumo.js
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de useInsumoForm.js (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Módulo 100% de funciones puras — sin React, sin
 *    estado, sin efectos secundarios. Extraído de useInsumoForm.js
 *    (280 líneas) como parte de DT-MODULARIZACIÓN.
 *
 *    detectarTypoInsumo es NUEVA como función pura — antes vivía
 *    mezclada dentro de evaluarSimilitud (useCallback + setState) en
 *    el hook. Al recibir `insumos` como parámetro explícito en vez de
 *    por closure, queda testeable sin mockear React y sin arrastrar
 *    dependencias implícitas de useCallback.
 * ------------------------------------------------------------
 */
import { SIMILITUD_TYPO_THRESHOLD } from '../constants';

/**
 * Distancia de Levenshtein normalizada (0.0–1.0), case/trim-insensitive.
 * @param {string} s1
 * @param {string} s2
 * @returns {number} 1.0 = idénticos, 0.0 = sin relación (o alguno vacío)
 */
export const calcularSimilitud = (s1, s2) => {
  const m = s1.toLowerCase().trim();
  const n = s2.toLowerCase().trim();
  if (m === n) return 1.0;
  if (!m.length || !n.length) return 0.0;
  const costos = [];
  for (let i = 0; i <= m.length; i++) {
    let ultimoValor = i;
    for (let j = 0; j <= n.length; j++) {
      if (i === 0) { costos[j] = j; }
      else if (j > 0) {
        let nuevoValor = costos[j - 1];
        if (m[i - 1] !== n[j - 1])
          nuevoValor = Math.min(nuevoValor, ultimoValor, costos[j]) + 1;
        costos[j - 1] = ultimoValor;
        ultimoValor = nuevoValor;
      }
    }
    if (i > 0) costos[n.length] = ultimoValor;
  }
  return 1.0 - costos[n.length] / Math.max(m.length, n.length);
};

const quitarTildes = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Búsqueda en vivo por subcadena (sin tildes, sin distinción de mayúsculas).
 * @param {string} texto
 * @param {Array} insumos
 * @param {string|null} currentId - excluye el insumo actual en modo edición
 * @param {number} [minChars=2]
 * @returns {Array} insumos que contienen `texto` en su nombre
 */
export const filtrarInsumosSimilares = (texto, insumos, currentId, minChars = 2) => {
  const limpio = texto.trim();
  if (limpio.length < minChars) return [];
  const busqueda = quitarTildes(limpio).toLowerCase();
  return insumos
    .filter(i => i.id !== currentId)
    .filter(i => quitarTildes(i.nombre).toLowerCase().includes(busqueda));
};

/**
 * Detecta si `targetName` es un posible typo de un insumo ya existente.
 * Compara contra el nombre COMPLETO de cada insumo y también contra cada
 * PALABRA individual por separado — toma el mejor score. Necesario para
 * nombres compuestos: "lech3" vs "Leche Entera" (frase completa) da un
 * score bajo por diferencia de longitud, pero "lech3" vs "Leche" (solo
 * la primera palabra) sí cruza el umbral (DT-ANTITYPO-LECH3).
 *
 * @param {string} targetName
 * @param {string|null} currentId
 * @param {Array} insumos
 * @param {number} [threshold=SIMILITUD_TYPO_THRESHOLD]
 * @returns {{nombre: string, score: number}|null}
 */
export const detectarTypoInsumo = (targetName, currentId, insumos, threshold = SIMILITUD_TYPO_THRESHOLD) => {
  if (!targetName.trim()) return null;
  const candidatos = insumos.filter(i => i.id !== currentId);
  for (const ins of candidatos) {
    const candidatosTexto = [ins.nombre, ...ins.nombre.split(' ')];
    const mejorScore = Math.max(...candidatosTexto.map(t => calcularSimilitud(targetName, t)));
    if (mejorScore >= threshold && mejorScore < 1.0) {
      return { nombre: ins.nombre, score: Math.round(mejorScore * 100) };
    }
  }
  return null;
};
/* [END OF MODIFICATION]: antiTypoInsumo.js — nuevo módulo de funciones
   puras extraídas de useInsumoForm.js. detectarTypoInsumo es la única
   función con comportamiento "nuevo" en el sentido estricto (antes era
   un bloque inline en un useCallback) — el resultado observable es
   idéntico al original. */