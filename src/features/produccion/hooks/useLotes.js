/* [FILE]: src/features/produccion/hooks/useLotes.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — fix completo del bug showToast → toast
*/
import { useState, useCallback, useMemo } from 'react';
import { useToast } from '@/shared/components/Toast';
import { fetchLotes, fetchMetricas, sincronizarVencidos, fetchIngredientesLote } from '../services/produccionService';

const ESTADOS_ACTIVOS   = ['sin_ventas', 'venta_parcial', 'vencido'];
const ESTADOS_HISTORIAL = ['vendido', 'perdida_total', 'reincorporado'];

export function useLotes() {
  const { toast } = useToast();
  const [lotes,    setLotes]    = useState([]);
  const [metricas, setMetricas] = useState(null);
  const [cargando, setCargando] = useState(false);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      await sincronizarVencidos();
      const [dataLotes, dataMetricas] = await Promise.all([fetchLotes(), fetchMetricas()]);
      setLotes(dataLotes);
      setMetricas(dataMetricas);
    } catch {
      toast.error('Error al cargar producción');
    } finally {
      setCargando(false);
    }
  }, [toast]);

  const lotesActivos   = useMemo(() => lotes.filter(l => ESTADOS_ACTIVOS.includes(l.estado)), [lotes]);
  const lotesHistorial = useMemo(() => lotes.filter(l => ESTADOS_HISTORIAL.includes(l.estado)), [lotes]);

  const cargarIngredientesLote = useCallback(async (loteId) => {
    try { return await fetchIngredientesLote(loteId); }
    catch { toast.error('Error al cargar ingredientes del lote'); return []; }
  }, [toast]);

  const actualizarLoteLocal = useCallback((loteId, cambios) => {
    setLotes(prev => prev.map(l => l.id === loteId ? { ...l, ...cambios } : l));
  }, []);

  return {
    lotesActivos, lotesHistorial, lotesTotales: lotes,
    metricas, cargando,
    cargarDatos, cargarIngredientesLote, actualizarLoteLocal,
  };
}
/* [END OF MODIFICATION]: useLotes — todos los showToast convertidos a toast.x() */