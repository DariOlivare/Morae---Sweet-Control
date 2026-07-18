/* [FILE]: src/features/produccion/hooks/useLotes.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-PAGINACION-PRODUCCION (3er módulo): 2 vistas paginadas independientes + preview
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: filtrarLotesPorEstado se MANTIENE exportada (ya
 * testeada, 7 casos en useLotes.test.js) aunque ya no se llama desde
 * este hook — el filtro por estado ahora vive en la RPC
 * obtener_lotes_paginado (parámetro p_vista). Se deja sin borrar
 * para no romper el test existente.
 *
 * CAMBIO DE COMPORTAMIENTO: actualizarLoteLocal desaparece. Con
 * paginación, una venta puede mover un lote de 'activos' a
 * 'historial' (ej. al vender el 100%) — un patch local ya no puede
 * reflejar ese cambio de vista. Toda mutación ahora dispara
 * cargarDatos() completo (refetch de ambas vistas + métricas +
 * preview). Más red, pero es la única forma correcta.
 *
 * lotesTotales ELIMINADO del return — sin consumidores verificados
 * (confirmado por el Tech Lead antes de este cambio).
 * ------------------------------------------------------------
 */
import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/shared/components/Toast';
import {
  fetchLotesPaginado, fetchMetricas, sincronizarVencidos, fetchIngredientesLote,
} from '../services/produccionService';
import { TAMANO_PAGINA_LOTES, TAMANO_PREVIEW_LOTES_ACTIVOS } from '../constants';

// ── Función pura — sin red, se mantiene testeada aunque ya no se
// llame internamente (ver useLotes.test.js, 7 casos). ──────────────
export const filtrarLotesPorEstado = (lotes, estadosPermitidos) =>
  lotes.filter(l => estadosPermitidos.includes(l.estado));

export function useLotes() {
  const { toast } = useToast();

  // ── Vista: Producción activa ──────────────────────────────────
  const [activos, setActivos]               = useState([]);
  const [totalActivos, setTotalActivos]     = useState(0);
  const [paginaActivos, setPaginaActivosRaw] = useState(1);
  const [cargandoActivos, setCargandoActivos] = useState(false);

  // ── Vista: Historial ───────────────────────────────────────────
  const [historial, setHistorial]             = useState([]);
  const [totalHistorial, setTotalHistorial]   = useState(0);
  const [paginaHistorial, setPaginaHistorialRaw] = useState(1);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);

  // ── Preview "En vitrina" (TabCalculadora) — no paginado ────────
  const [preview, setPreview]               = useState([]);
  const [cargandoPreview, setCargandoPreview] = useState(false);

  // ── Métricas globales ───────────────────────────────────────────
  const [metricas, setMetricas]             = useState(null);
  const [cargandoMetricas, setCargandoMetricas] = useState(false);

  const setPaginaActivos   = useCallback((p) => setPaginaActivosRaw(p), []);
  const setPaginaHistorial = useCallback((p) => setPaginaHistorialRaw(p), []);

  const fetchVistaActivos = useCallback(async () => {
    setCargandoActivos(true);
    try {
      const data = await fetchLotesPaginado({ pagina: paginaActivos, tamanoPagina: TAMANO_PAGINA_LOTES, vista: 'activos' });
      setActivos(data);
      setTotalActivos(data?.[0]?.total_count ?? 0);
    } catch {
      toast.error('Error al cargar producción activa');
    } finally {
      setCargandoActivos(false);
    }
  }, [paginaActivos, toast]);

  const fetchVistaHistorial = useCallback(async () => {
    setCargandoHistorial(true);
    try {
      const data = await fetchLotesPaginado({ pagina: paginaHistorial, tamanoPagina: TAMANO_PAGINA_LOTES, vista: 'historial' });
      setHistorial(data);
      setTotalHistorial(data?.[0]?.total_count ?? 0);
    } catch {
      toast.error('Error al cargar historial de lotes');
    } finally {
      setCargandoHistorial(false);
    }
  }, [paginaHistorial, toast]);

  const fetchPreview = useCallback(async () => {
    setCargandoPreview(true);
    try {
      const data = await fetchLotesPaginado({ pagina: 1, tamanoPagina: TAMANO_PREVIEW_LOTES_ACTIVOS, vista: 'activos' });
      setPreview(data);
    } catch {
      // no crítico — TabCalculadora simplemente no muestra el preview
    } finally {
      setCargandoPreview(false);
    }
  }, []);

  const fetchMetricasProduccion = useCallback(async () => {
    setCargandoMetricas(true);
    try {
      const data = await fetchMetricas();
      setMetricas(data);
    } catch {
      toast.error('Error al cargar métricas de producción');
    } finally {
      setCargandoMetricas(false);
    }
  }, [toast]);

  // Recarga automática al cambiar de página en cada vista, de forma independiente.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch real (mismo patrón ya aplicado en useInsumos.js/useRecetas.js); fetchVistaActivos() marca loading como primer paso de una operación async
  useEffect(() => { fetchVistaActivos(); }, [fetchVistaActivos]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mismo caso: fetchVistaHistorial() es un fetch async real
  useEffect(() => { fetchVistaHistorial(); }, [fetchVistaHistorial]);

  /** Sincroniza vencidos y refresca TODO: ambas vistas (su página
   *  actual), métricas y preview. Usar en la carga inicial, al cambiar
   *  de tab, y tras cualquier mutación (venta/resolución) — un lote
   *  puede cambiar de vista y no hay forma correcta de parchearlo
   *  localmente sin refetch. */
  const cargarDatos = useCallback(async () => {
    await sincronizarVencidos();
    await Promise.all([
      fetchVistaActivos(),
      fetchVistaHistorial(),
      fetchMetricasProduccion(),
      fetchPreview(),
    ]);
  }, [fetchVistaActivos, fetchVistaHistorial, fetchMetricasProduccion, fetchPreview]);

  const cargarIngredientesLote = useCallback(async (loteId) => {
    try { return await fetchIngredientesLote(loteId); }
    catch { toast.error('Error al cargar ingredientes del lote'); return []; }
  }, [toast]);

  return {
    activos, totalActivos, paginaActivos, setPaginaActivos, cargandoActivos,
    historial, totalHistorial, paginaHistorial, setPaginaHistorial, cargandoHistorial,
    preview, cargandoPreview,
    metricas, cargando: cargandoMetricas,
    cargarDatos, cargarIngredientesLote,
  };
}
/* [END OF MODIFICATION]: useLotes.js — migrado a 2 vistas paginadas
   independientes (activos/historial) + preview no paginado para
   TabCalculadora. actualizarLoteLocal y lotesTotales eliminados
   (confirmado sin consumidores). filtrarLotesPorEstado se mantiene
   exportada intacta para useLotes.test.js. */