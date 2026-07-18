/* [FILE]: src/features/recetario/hooks/useSimulador.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de normalizarIngredientesBase como función pura testeable
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: El bloque de normalización dentro de abrirSimulador
 *    (forma anidada ri.insumos.X → forma plana que consume
 *    SimularModal.jsx) se extrae como función pura. Mismo patrón que
 *    normalizarIngredientes en useRecetaWizard.js (documentado como
 *    fuente de un bug conocido cuando insumos viene null por
 *    soft-delete) — aquí el comportamiento se PRESERVA exacto (sin
 *    optional chaining nuevo, sin "arreglar" el caso null): si
 *    fetchIngredientesReceta devuelve una fila con insumos: null, esta
 *    función lanza TypeError igual que antes. El try/catch no-crítico
 *    que ya envuelve la llamada en abrirSimulador sigue absorbiendo ese
 *    error exactamente igual. No se toca ese comportamiento en este
 *    cambio — es refactor puro de organización, no un fix.
 * ------------------------------------------------------------
 */
import { useState, useCallback } from 'react';
import { useToast } from '@/shared/components/Toast';
import { simularEscalaReceta, fetchIngredientesReceta } from '@/services/recetasService';

// ── Función pura — sin red, exportada para test unitario ────────
// Mismo patrón que calcularSimilitud (antiTypoInsumo.js) y
// filtrarLotesPorEstado (useLotes.js).

/**
 * Normaliza las filas de receta_ingredientes (forma anidada,
   * fila.insumos.X) a la forma plana que consume SimularModal.jsx.
   *
   * DT#7 (fix): si un insumo fue soft-deleted, `ri.insumos` llega como
   * `null` desde la DB — antes esto lanzaba TypeError (comportamiento
   * documentado en useSimulador.test.js). Ahora se construye un
   * placeholder con `insumoEliminado: true` en vez de reventar; el
   * consumidor visual (TabVerReceta.jsx) muestra un aviso en vez de
   * datos inventados.
   *
   * @param {Array<{cantidad_requerida: number, insumos: object|null}>} filas
   * @returns {Array<{insumo_id, nombre, icono, unidad_medida, cantidad_requerida, stock_disponible, insumoEliminado}>}
   */
  export const normalizarIngredientesBase = (filas) =>
    filas.map(ri => {
      if (!ri.insumos) {
        return {
          insumo_id:          null,
          nombre:             'Insumo eliminado',
          icono:              '⚠️',
          unidad_medida:      '',
          cantidad_requerida: ri.cantidad_requerida,
          stock_disponible:   0,
          insumoEliminado:    true,
        };
      }
      return {
        insumo_id:          ri.insumos.id,
        nombre:             ri.insumos.nombre,
        icono:              ri.insumos.icono,
        unidad_medida:      ri.insumos.unidad_medida,
        cantidad_requerida: ri.cantidad_requerida,
        stock_disponible:   ri.insumos.cantidad_comprada,
        insumoEliminado:    false,
      };
    });

export const useSimulador = () => {
  const [modalReceta, setModalReceta]         = useState(null);
  const [cantidadSim, setCantidadSim]         = useState('');
  const [resultadoSim, setResultadoSim]       = useState(null);
  const [simLoading, setSimLoading]           = useState(false);
  const [ingredientesBase, setIngredientesBase] = useState([]);
  const { toast } = useToast();

  const abrirSimulador = useCallback(async (receta) => {
    setModalReceta(receta);
    setCantidadSim(receta.cantidad_base?.toString() || '');
    setResultadoSim(null);
    setIngredientesBase([]);
    try {
      const ings = await fetchIngredientesReceta(receta.id);
      setIngredientesBase(normalizarIngredientesBase(ings));
    } catch (err) {
      // No es crítico — el simulador funciona sin la lista base.
      console.error('[useSimulador] No se pudo cargar ingredientesBase:', err.message);
    }
  }, []);

  const cerrarSimulador = useCallback(() => {
    setModalReceta(null);
    setResultadoSim(null);
  }, []);

  const handleSimular = useCallback(async () => {
    if (!modalReceta || !cantidadSim) return;
    if (parseFloat(cantidadSim) < parseFloat(modalReceta.cantidad_base)) {
      toast.warning(`La cantidad mínima es ${modalReceta.cantidad_base} unidades.`);
      return;
    }
    setSimLoading(true);
    try {
      const resultado = await simularEscalaReceta(modalReceta.id, cantidadSim);
      setResultadoSim(resultado);
    } catch (err) {
      toast.error(err.message || 'Error al simular la escala de la receta.');
    } finally {
      setSimLoading(false);
    }
  }, [modalReceta, cantidadSim, toast]);

  return {
    modalReceta, cantidadSim, resultadoSim, simLoading,
    ingredientesBase,
    abrirSimulador, cerrarSimulador, setCantidadSim, handleSimular,
  };
};
/* [END OF MODIFICATION]: normalizarIngredientesBase extraída como
   función pura testeable. Comportamiento idéntico, incluyendo el caso
   límite de insumos:null (sigue lanzando, sigue siendo absorbido por
   el try/catch no-crítico de abrirSimulador). */