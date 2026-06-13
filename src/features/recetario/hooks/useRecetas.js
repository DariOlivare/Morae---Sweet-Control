/* [FILE]: src/features/recetario/hooks/useRecetas.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module recetario/hooks/useRecetas
 * @description Orquesta el estado de datos del recetario y las operaciones
 * de carga y eliminación. No contiene lógica de wizard ni simulador.
 *
 * @returns {{
 *   recetas, insumos, loading, actionLoading,
 *   cargarDatos, handleEliminar
 * }}
 */
import { useState, useCallback } from 'react';
import { useToast } from '@/shared/components/Toast';
import { fetchRecetas, fetchInsumosParaReceta, eliminarRecetaLogica } from '@/services/recetasService';

export const useRecetas = () => {
  const [recetas, setRecetas]             = useState([]);
  const [insumos, setInsumos]             = useState([]);
  const [loading, setLoading]             = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();

  // ── CARGA INICIAL ─────────────────────────────────────────────
  const cargarDatos = useCallback(async () => {
    setLoading(true);
    try {
      const [dataRecetas, dataInsumos] = await Promise.allSettled([
        fetchRecetas(),
        fetchInsumosParaReceta(),
      ]);
      if (dataRecetas.status === 'fulfilled') setRecetas(dataRecetas.value);
      if (dataInsumos.status === 'fulfilled') setInsumos(dataInsumos.value);
      if (dataInsumos.status === 'rejected')
        toast.warning(`Ingredientes no disponibles: ${dataInsumos.reason.message}`);
    } catch (err) {
      toast.error(`Error al cargar recetario: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // ── SOFT DELETE ───────────────────────────────────────────────
  /**
   * Invocar solo desde ModalConfirmacion — no usa window.confirm.
   * @param {string} id
   * @param {string} nombre
   */
  const handleEliminar = useCallback(async (id, nombre) => {
    setActionLoading(true);
    try {
      await eliminarRecetaLogica(id);
      toast.success(`Receta "${nombre}" retirada del recetario.`);
      await cargarDatos();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  }, [cargarDatos, toast]);

  return {
    recetas,
    insumos,
    loading,
    actionLoading,
    cargarDatos,
    handleEliminar,
  };
};
/* [END OF MODIFICATION]: Hook de datos del recetario — carga + soft-delete */