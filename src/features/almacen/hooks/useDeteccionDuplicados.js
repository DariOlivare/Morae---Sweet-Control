/* [FILE]: src/features/almacen/hooks/useDeteccionDuplicados.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extiende detección local con verificación remota debounced (buscar_insumos_similares), cierra DT documentada en 11-SPRINT_STATE.md
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: La detección local (detectarTypoInsumo) sigue
 * corriendo instantánea sobre `insumos` (solo la página visible) para
 * feedback inmediato sin latencia de red. Se agrega una segunda capa:
 * tras 300ms sin cambios en el nombre (mismo patrón de useDebounce ya
 * usado en Insumos.jsx), se consulta buscar_insumos_similares contra
 * el catálogo COMPLETO. Si el candidato remoto tiene score más alto
 * que el local, se sustituye el banner — el usuario nunca ve un peor
 * resultado reemplazando uno mejor.
 *
 * minChars=2 se mantiene igual que filtrarInsumosSimilares (ya
 * existente) para no disparar la RPC en cada letra suelta.
 * ------------------------------------------------------------
 */
import { useState, useCallback, useEffect, useRef } from 'react';
import { detectarTypoInsumo, filtrarInsumosSimilares } from '../utils/antiTypoInsumo';
import { buscarInsumosSimilaresRemoto } from '../services/insumosSimilaresService';
import { useDebounce } from '@/shared/hooks/useDebounce';

const MIN_CHARS_REMOTO = 2;

export function useDeteccionDuplicados(insumos) {
  const [typoSugerencia, setTypo]                       = useState(null);
  const [sugerenciasFiltradas, setSugerenciasFiltradas] = useState([]);

  // ── Estado para la verificación remota (debounced) ────────────
  const [nombreEvaluado, setNombreEvaluado]     = useState('');
  const [currentIdEvaluado, setCurrentIdEvaluado] = useState(null);
  const nombreDebounced = useDebounce(nombreEvaluado, 300);

  // Evita aplicar una respuesta remota "vieja" que llega después de
  // que el usuario ya cambió de campo/cerró el formulario.
  const vigenteRef = useRef(0);

  /** Ejecuta anti-typo local + búsqueda en vivo — sin cambios de comportamiento. */
  const evaluarNombre = useCallback((valor, currentId) => {
    setTypo(detectarTypoInsumo(valor, currentId, insumos));
    setSugerenciasFiltradas(filtrarInsumosSimilares(valor, insumos, currentId));
    // Dispara el ciclo de verificación remota (debounced más abajo)
    setNombreEvaluado(valor);
    setCurrentIdEvaluado(currentId);
  }, [insumos]);

  // ── Verificación remota — cubre TODO el catálogo, no solo la página ──
  useEffect(() => {
    const texto = nombreDebounced.trim();
    if (texto.length < MIN_CHARS_REMOTO) return;

    const idPeticion = ++vigenteRef.current;

    buscarInsumosSimilaresRemoto(texto, currentIdEvaluado).then((candidatos) => {
      if (idPeticion !== vigenteRef.current) return; // respuesta obsoleta — ignorar
      if (candidatos.length === 0) return;

      const mejorRemoto = candidatos[0];
      const scoreRemoto = Math.round(mejorRemoto.similitud * 100);

      // Solo reemplaza si el candidato remoto es más confiable que el
      // que ya se mostró localmente (o si no había ninguno local).
      setTypo(prev => {
        if (!prev || scoreRemoto > prev.score) {
          return { nombre: mejorRemoto.nombre, score: scoreRemoto };
        }
        return prev;
      });
    });
  }, [nombreDebounced, currentIdEvaluado]);

  /** Limpia ambos estados — usar al abrir/cerrar el formulario. */
  const resetDeteccion = useCallback(() => {
    setTypo(null);
    setSugerenciasFiltradas([]);
    setNombreEvaluado('');
    setCurrentIdEvaluado(null);
    vigenteRef.current++; // invalida cualquier respuesta remota en vuelo
  }, []);

  const dismissTypo = useCallback(() => setTypo(null), []);

  return {
    typoSugerencia,
    sugerenciasFiltradas,
    evaluarNombre,
    resetDeteccion,
    dismissTypo,
    setSugerenciasFiltradas,
  };
}
/* [END OF MODIFICATION]: useDeteccionDuplicados.js — agrega verificación
   remota debounced (300ms) vía buscar_insumos_similares, cubriendo el
   catálogo completo de insumos activos. Detección local intacta (feedback
   instantáneo sobre la página visible). vigenteRef evita condiciones de
   carrera con respuestas obsoletas de red. Mismo contrato de retorno
   hacia useInsumoForm.js — cero cambios ahí. */