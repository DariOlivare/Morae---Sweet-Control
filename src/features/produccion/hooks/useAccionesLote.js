/* [FILE]: src/features/produccion/hooks/useAccionesLote.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — fix completo del bug showToast → toast
*/
import { useState, useCallback } from 'react';
import { useToast } from '@/shared/components/Toast';
import { registrarVenta, resolverLoteVencido } from '../services/produccionService';

export function useAccionesLote({ onLoteActualizado }) {
  const { toast } = useToast();

  const [loadingPorLote, setLoadingPorLote] = useState({});

  const setLoading = (loteId, valor) =>
    setLoadingPorLote(prev => ({ ...prev, [loteId]: valor }));

  const handleRegistrarVenta = useCallback(async (loteId, unidadesVendidas) => {
    setLoading(loteId, true);
    try {
      const resultado = await registrarVenta(loteId, unidadesVendidas);
      toast.success(
        resultado.nuevo_estado === 'vendido'
          ? '¡Lote vendido completamente! 🎉'
          : `${unidadesVendidas} unidades registradas`
      );
      onLoteActualizado?.(loteId, {
        unidades_vendidas: resultado.unidades_vendidas,
        estado:            resultado.nuevo_estado,
      });
      return resultado;
    } catch (err) {
      toast.error(err.message ?? 'Error al registrar la venta');
      return null;
    } finally {
      setLoading(loteId, false);
    }
  }, [toast, onLoteActualizado]);

  const handleResolverVencido = useCallback(async (loteId, tipoResolucion) => {
    setLoading(loteId, true);
    try {
      const resultado = await resolverLoteVencido(loteId, tipoResolucion);
      const msg = tipoResolucion === 'reincorporar'
        ? 'Ingredientes reincorporados al almacén'
        : 'Lote registrado como pérdida total';
      tipoResolucion === 'reincorporar' ? toast.success(msg) : toast.warning(msg);
      onLoteActualizado?.(loteId, { estado: resultado.estado_final });
      return resultado;
    } catch (err) {
      toast.error(err.message ?? 'Error al resolver el lote');
      return null;
    } finally {
      setLoading(loteId, false);
    }
  }, [toast, onLoteActualizado]);

  return {
    loadingPorLote,
    handleRegistrarVenta,
    handleResolverVencido,
  };
}
/* [END OF MODIFICATION]: useAccionesLote — todos los showToast convertidos a toast.x() */