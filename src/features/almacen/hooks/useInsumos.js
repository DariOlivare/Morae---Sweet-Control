/* [FILE]: src/features/almacen/hooks/useInsumos.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-PAGINACION-ALMACEN (P3 Issue 5): fetchInsumos migrado a RPC paginada + fetchMetricas nueva
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: obtener_insumos_con_actividad() (sin parámetros)
 * queda INTACTA en el backend, simplemente este hook ya no la llama —
 * ahora usa obtener_insumos_paginado(pagina, tamano, busqueda,
 * categoria) + obtener_metricas_almacen() para los KPIs globales.
 * ✨ NOTA FRONTEND: alerta/agotado dejan de calcularse en Insumos.jsx
 * (tieneAlerta/estaAgotado eliminados) — ahora son columnas que vienen
 * ya resueltas por fila desde el backend. Todas las mutaciones
 * (soft-delete, nueva compra, corrección, revisión) refrescan TANTO
 * la página actual como las métricas globales — una compra puede
 * sacar un insumo de "alerta" sin cambiar qué página estás viendo.
 * ------------------------------------------------------------
 */
import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/backend/supabaseClient';
import { useToast } from '@/shared/components/Toast';
import { subirImagenInsumo } from '@/services/recetasService';
import { TAMANO_PAGINA_ALMACEN } from '../constants';

export const useInsumos = () => {
  const [insumos, setInsumos]             = useState([]);
  const [totalFiltrado, setTotalFiltrado] = useState(0);
  const [loading, setLoading]             = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();

  // ── ESTADO DE PAGINACIÓN/FILTRO ──────────────────────────────
  const [pagina, setPagina]               = useState(1);
  const [busqueda, setBusquedaRaw]        = useState('');
  const [categoria, setCategoriaRaw]      = useState('Todos');

  // Cambiar búsqueda/categoría resetea a página 1 — evita quedar en
  // una página que ya no existe para el nuevo filtro.
  const setBusqueda  = useCallback((valor) => { setBusquedaRaw(valor); setPagina(1); }, []);
  const setCategoria = useCallback((valor) => { setCategoriaRaw(valor); setPagina(1); }, []);

  // ── MÉTRICAS GLOBALES (independientes de la página actual) ──
  const [metricas, setMetricas]               = useState(null);
  const [metricasLoading, setMetricasLoading] = useState(true);

  const fetchMetricas = useCallback(async () => {
    setMetricasLoading(true);
    try {
      const { data, error } = await supabase.rpc('obtener_metricas_almacen');
      if (error) throw error;
      setMetricas(data?.[0] ?? null);
    } catch (err) {
      toast.error(`Error al cargar métricas del almacén: ${err.message}`);
    } finally {
      setMetricasLoading(false);
    }
  }, [toast]);

  // ── LECTURA PAGINADA ──────────────────────────────────────────
  const fetchInsumos = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('obtener_insumos_paginado', {
        p_pagina:        pagina,
        p_tamano_pagina: TAMANO_PAGINA_ALMACEN,
        p_busqueda:      busqueda.trim() || null,
        p_categoria:     categoria,
      });
      if (error) throw error;
      setInsumos(data || []);
      setTotalFiltrado(data?.[0]?.total_count ?? 0);
    } catch (err) {
      toast.error(`Error al cargar almacén: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [toast, pagina, busqueda, categoria]);

  // Recarga automática cuando cambian página/búsqueda/categoría.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch real (patrón estándar); fetchInsumos() marca loading=true como primer paso de una operación async, no derivación síncrona de estado
   useEffect(() => { fetchInsumos(); }, [fetchInsumos]);
 
  // Carga inicial de métricas — no depende de filtros.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mismo caso: fetchMetricas() es un fetch async real
   useEffect(() => { fetchMetricas(); }, [fetchMetricas]);

  /** Refresca AMBOS: página actual + métricas globales. Usar tras
   *  cualquier mutación (una compra puede sacar un insumo de alerta
   *  sin cambiar la página en la que estás parado). */
  const refrescarTodo = useCallback(async () => {
    await Promise.all([fetchInsumos(), fetchMetricas()]);
  }, [fetchInsumos, fetchMetricas]);

  // ── SOFT-DELETE ───────────────────────────────────────────────
  const handleSoftDelete = useCallback(async (id, nombre) => {
    setActionLoading(true);
    try {
      const { error } = await supabase
        .rpc('dar_de_baja_insumo', { p_insumo_id: id });

      if (error) throw error;
      toast.success(`Insumo "${nombre}" removido del almacén.`);
      await refrescarTodo();
    } catch (err) {
      const msg = err.message?.includes('PERMISO_DENEGADO')
        ? 'Solo administradores pueden dar de baja insumos.'
        : err.message?.includes('INSUMO_NO_ENCONTRADO')
        ? 'El insumo no existe o ya fue dado de baja.'
        : err.message;
      toast.error(`Imposible eliminar: ${msg}`);
    } finally {
      setActionLoading(false);
    }
  }, [refrescarTodo, toast]);

  // ── MARCAR REVISIÓN ───────────────────────────────────────────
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
      await refrescarTodo();
    } catch (err) {
      toast.error(`Error al registrar revisión: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  }, [refrescarTodo, toast]);

  // ── CORREGIR COSTO ────────────────────────────────────────────
  const handleCorregirCosto = useCallback(async (insumo, { deltaCantidad, deltaCosto, motivo }) => {
    setActionLoading(true);
    try {
      const claveAuth = Object.keys(localStorage).find(k => k.includes('auth-token'));
      const sesion    = claveAuth ? JSON.parse(localStorage.getItem(claveAuth)) : null;
      if (!sesion?.access_token) throw new Error('Sin sesión activa. Inicia sesión nuevamente.');

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/corregir_costo_insumo`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey:        import.meta.env.VITE_SUPABASE_ANON_KEY,
            Authorization: `Bearer ${sesion.access_token}`,
          },
          body: JSON.stringify({
            p_insumo_id:      insumo.id,
            p_delta_cantidad: deltaCantidad,
            p_delta_costo:    deltaCosto,
            p_motivo:         motivo,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        const crudo = data.message || data.hint || '';
        const mensaje =
          crudo.includes('PERMISO_DENEGADO')     ? 'Solo administradores pueden corregir costos.' :
          crudo.includes('MOTIVO_INVALIDO')      ? 'El motivo debe tener al menos 10 caracteres.' :
          crudo.includes('AJUSTE_VACIO')         ? 'El ajuste debe modificar cantidad o costo.' :
          crudo.includes('RESULTADO_INVALIDO')   ? 'El resultado de la corrección no puede quedar negativo.' :
          crudo.includes('INSUMO_NO_ENCONTRADO') ? 'El insumo no existe o fue eliminado.' :
          crudo || 'Error al registrar la corrección.';
        throw new Error(mensaje);
      }

      toast.success(`Corrección de "${insumo.nombre}" registrada correctamente.`);
      await refrescarTodo();
      return true;
    } catch (err) {
      toast.error(err.message || 'Error al registrar la corrección.');
      return false;
    } finally {
      setActionLoading(false);
    }
  }, [refrescarTodo, toast]);

  // ── NUEVA COMPRA ──────────────────────────────────────────────
  const handleNuevaCompra = useCallback(async (insumo, { cantidad, costoTotal, fechaCompra }) => {
    setActionLoading(true);
    try {
      const claveAuth = Object.keys(localStorage).find(k => k.includes('auth-token'));
      const sesion    = claveAuth ? JSON.parse(localStorage.getItem(claveAuth)) : null;
      if (!sesion?.access_token) throw new Error('Sin sesión activa. Inicia sesión nuevamente.');

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/registrar_compra_insumo`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey:        import.meta.env.VITE_SUPABASE_ANON_KEY,
            Authorization: `Bearer ${sesion.access_token}`,
          },
          body: JSON.stringify({
            p_insumo_id:    insumo.id,
            p_cantidad:     cantidad,
            p_costo_total:  costoTotal,
            p_fecha_compra: fechaCompra ? new Date(fechaCompra).toISOString() : null,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.hint || 'Error al registrar la compra.');

      toast.success(`Compra de "${insumo.nombre}" registrada — nueva capa FIFO creada.`);
      await refrescarTodo();
    } catch (err) {
      toast.error(err.message || 'Error al registrar la compra.');
    } finally {
      setActionLoading(false);
    }
  }, [refrescarTodo, toast]);

  // ── SUBIDA DE IMAGEN ──────────────────────────────────────────
  const handleImagenUploadInsumo = useCallback(async (insumoId, file) => {
    setActionLoading(true);
    try {
      const publicUrl = await subirImagenInsumo(insumoId, file);
      const { error } = await supabase
        .from('insumos')
        .update({ imagen_url: publicUrl })
        .eq('id', insumoId);
      if (error) throw error;
      toast.success('Imagen del insumo actualizada.');
      await fetchInsumos(); // la imagen no afecta métricas — solo refresca la página
    } catch (err) {
      toast.error(err.message || 'Error al subir la imagen.');
    } finally {
      setActionLoading(false);
    }
  }, [fetchInsumos, toast]);

  return {
    insumos,
    totalFiltrado,
    loading,
    actionLoading,
    metricas,
    metricasLoading,
    // Paginación/filtro
    pagina, setPagina,
    busqueda, setBusqueda,
    categoria, setCategoria,
    // CRUD
    fetchInsumos,
    handleSoftDelete,
    handleMarcarRevision,
    handleNuevaCompra,
    handleImagenUploadInsumo,
    handleCorregirCosto,
  };
};
/* [END OF MODIFICATION]: useInsumos.js — migrado de
   obtener_insumos_con_actividad (sin paginar) a
   obtener_insumos_paginado + obtener_metricas_almacen. Toda mutación
   ahora llama refrescarTodo() en vez de solo fetchInsumos(), excepto
   la subida de imagen (no afecta métricas). Nuevo estado de
   pagina/busqueda/categoria expuesto para que Insumos.jsx los
   controle en vez de filtrar localmente. */