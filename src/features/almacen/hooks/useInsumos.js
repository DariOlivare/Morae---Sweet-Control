/* [FILE]: src/features/almacen/hooks/useInsumos.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module almacen/hooks/useInsumos
 * @description Orquesta el estado de datos del almacén y las operaciones
 * CRUD contra Supabase. No contiene lógica de formulario ni de UI visual.
 *
 * @returns {{
 *   insumos: Array,
 *   loading: boolean,
 *   actionLoading: boolean,
 *   fetchInsumos: Function,
 *   handleSoftDelete: Function,
 *   handleMarcarRevision: Function,
 * }}
 */
import { useState, useCallback } from 'react';
import { supabase } from '@/backend/supabaseClient';
import { useToast } from '@/shared/components/Toast';

export const useInsumos = () => {
  const [insumos, setInsumos]             = useState([]);
  const [loading, setLoading]             = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();

  // ── LECTURA ──────────────────────────────────────────────────
  const fetchInsumos = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('obtener_insumos_con_actividad');
      if (error) throw error;
      setInsumos(data || []);
    } catch (err) {
      toast.error(`Error al cargar almacén: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // ── SOFT-DELETE ───────────────────────────────────────────────
  /**
   * Debe invocarse SOLO desde ModalConfirmacion — no usa window.confirm.
   * @param {string} id - UUID del insumo
   * @param {string} nombre - para el mensaje de feedback
   */
  
  const handleSoftDelete = useCallback(async (id, nombre) => {
    setActionLoading(true);
    try {
      const { error } = await supabase
        .rpc('dar_de_baja_insumo', { p_insumo_id: id });

      if (error) throw error;
      toast.success(`Insumo "${nombre}" removido del almacén.`);
      await fetchInsumos();
    } catch (err) {
      // Extrae el mensaje limpio de la excepción de PostgreSQL
      const msg = err.message?.includes('PERMISO_DENEGADO')
        ? 'Solo administradores pueden dar de baja insumos.'
        : err.message?.includes('INSUMO_NO_ENCONTRADO')
        ? 'El insumo no existe o ya fue dado de baja.'
        : err.message;
      toast.error(`Imposible eliminar: ${msg}`);
    } finally {
      setActionLoading(false);
    }
  }, [fetchInsumos, toast]);

  // ── MARCAR REVISIÓN ───────────────────────────────────────────
  /**
   * @param {'ok'|'editar'} accion
   * @param {object} insumoRevision - el insumo completo del modal
   * @param {Function} onEditar - callback para abrir el formulario en modo edición
   */
  const handleMarcarRevision = useCallback(async (accion, insumoRevision, onEditar) => {
    if (!insumoRevision) return;

    if (accion === 'editar') {
      onEditar(insumoRevision);
      return;
    }

    setActionLoading(true);
    try {
      const { error } = await supabase
        .rpc('marcar_revision_insumo', { p_insumo_id: insumoRevision.id });

      if (error) throw error;
      toast.success(`Revisión de "${insumoRevision.nombre}" registrada.`);
      await fetchInsumos();
    } catch (err) {
      toast.error(`Error al registrar revisión: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  }, [fetchInsumos, toast]);

  return {
    insumos,
    loading,
    actionLoading,
    fetchInsumos,
    handleSoftDelete,
    handleMarcarRevision,
  };
};
/* [END OF MODIFICATION]: Hook de datos del almacén — CRUD + alertas */