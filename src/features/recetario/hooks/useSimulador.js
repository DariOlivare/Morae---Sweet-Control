/* [FILE]: src/features/recetario/hooks/useSimulador.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module recetario/hooks/useSimulador
 * @description Gestiona el estado y lógica del modal Ver y Simular.
 *
 * @returns {{
 *   modalReceta, cantidadSim, resultadoSim, simLoading,
 *   abrirSimulador, cerrarSimulador, setCantidadSim, handleSimular
 * }}
 */
import { useState, useCallback } from 'react';
import { useToast } from '@/shared/components/Toast';
import { simularEscalaReceta, fetchIngredientesReceta } from '@/services/recetasService';

export const useSimulador = () => {
  const [modalReceta, setModalReceta]         = useState(null);
  const [cantidadSim, setCantidadSim]         = useState('');
  const [resultadoSim, setResultadoSim]       = useState(null);
  const [simLoading, setSimLoading]           = useState(false);
  const [ingredientesBase, setIngredientesBase] = useState([]);  // ← nuevo
  const { toast } = useToast();

  const abrirSimulador = useCallback(async (receta) => {
    setModalReceta(receta);
    setCantidadSim(receta.cantidad_base?.toString() || '');
    setResultadoSim(null);
    setIngredientesBase([]);
    // Cargar ingredientes base al abrir
    try {
      const ings = await fetchIngredientesReceta(receta.id);
      // Normalizar estructura para el modal
      const normalizados = ings.map(ri => ({
        insumo_id:          ri.insumos.id,
        nombre:             ri.insumos.nombre,
        icono:              ri.insumos.icono,
        unidad_medida:      ri.insumos.unidad_medida,
        cantidad_requerida: ri.cantidad_requerida,
        stock_disponible:   ri.insumos.cantidad_comprada,
      }));
      setIngredientesBase(normalizados);
    } catch {
      // No es crítico — el simulador funciona sin la lista base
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
      toast.error(err.message);
    } finally {
      setSimLoading(false);
    }
  }, [modalReceta, cantidadSim, toast]);

  return {
    modalReceta, cantidadSim, resultadoSim, simLoading,
    ingredientesBase,                         // ← nuevo
    abrirSimulador, cerrarSimulador, setCantidadSim, handleSimular,
  };
};
/* [END OF MODIFICATION]: Hook del simulador de escala */