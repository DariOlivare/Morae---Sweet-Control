/* [FILE]: src/features/recetario/hooks/useRecetas.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-PAGINACION-RECETARIO (P3 Issue 5, 2do módulo)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: fetchRecetas() (select('*') sin paginar) se
 * reemplaza por obtener_recetas_paginado + obtener_metricas_recetario.
 * fetchInsumosParaReceta NO se toca — sigue trayendo el catálogo
 * completo de insumos para el dropdown de ingredientes del wizard,
 * fuera del alcance de esta paginación.
 * ✨ NOTA FRONTEND: `cargarDatos` (nombre ya consumido por
 * useRecetaWizard.js, RecetaCard.jsx→handleEliminar, y el flujo de
 * creación cruzada de insumos en Recetas.jsx) ahora es un
 * "refrescar todo" — recarga la página actual de recetas, las
 * métricas globales, Y el catálogo de insumos para ingredientes.
 * Mismo criterio que refrescarTodo en useInsumos.js.
 * ------------------------------------------------------------
 */
import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/backend/supabaseClient';
import { useToast } from '@/shared/components/Toast';
import { fetchInsumosParaReceta, eliminarRecetaLogica } from '@/services/recetasService';
import { TAMANO_PAGINA_RECETARIO } from '../constants';

export const useRecetas = () => {
  const [recetas, setRecetas]             = useState([]);
  const [totalFiltrado, setTotalFiltrado] = useState(0);
  const [insumos, setInsumos]             = useState([]);
  const [loading, setLoading]             = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();

  // ── ESTADO DE PAGINACIÓN/FILTRO ──────────────────────────────
  const [pagina, setPagina]         = useState(1);
  const [busqueda, setBusquedaRaw]  = useState('');
  const [categoria, setCategoriaRaw] = useState('Todos');

  const setBusqueda  = useCallback((valor) => { setBusquedaRaw(valor); setPagina(1); }, []);
  const setCategoria = useCallback((valor) => { setCategoriaRaw(valor); setPagina(1); }, []);

  // ── MÉTRICAS GLOBALES (independientes de página/filtro) ──────
  const [metricas, setMetricas]               = useState(null);
  const [metricasLoading, setMetricasLoading] = useState(true);

  const fetchMetricas = useCallback(async () => {
    setMetricasLoading(true);
    try {
      const { data, error } = await supabase.rpc('obtener_metricas_recetario');
      if (error) throw error;
      setMetricas(data?.[0] ?? null);
    } catch (err) {
      toast.error(`Error al cargar métricas del recetario: ${err.message}`);
    } finally {
      setMetricasLoading(false);
    }
  }, [toast]);

  // ── LECTURA PAGINADA DE RECETAS ───────────────────────────────
  const fetchRecetasPagina = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('obtener_recetas_paginado', {
        p_pagina:        pagina,
        p_tamano_pagina: TAMANO_PAGINA_RECETARIO,
        p_busqueda:      busqueda.trim() || null,
        p_categoria:     categoria,
      });
      if (error) throw error;
      setRecetas(data || []);
      setTotalFiltrado(data?.[0]?.total_count ?? 0);
    } catch (err) {
      toast.error(`Error al cargar recetario: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [toast, pagina, busqueda, categoria]);

  // ── CATÁLOGO DE INSUMOS PARA INGREDIENTES (no paginado) ──────
  const fetchInsumosIngredientes = useCallback(async () => {
    try {
      const data = await fetchInsumosParaReceta();
      setInsumos(data);
    } catch (err) {
      toast.warning(`Ingredientes no disponibles: ${err.message}`);
    }
  }, [toast]);

  // Recarga automática al cambiar página/búsqueda/categoría.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch real (mismo patrón que useInsumos.js); fetchRecetasPagina() marca loading=true como primer paso de una operación async, no derivación síncrona de estado
  useEffect(() => { fetchRecetasPagina(); }, [fetchRecetasPagina]);

  // Cargas iniciales independientes de filtros.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mismo caso: fetchMetricas() es un fetch async real
  useEffect(() => { fetchMetricas(); }, [fetchMetricas]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mismo caso: fetchInsumosIngredientes() es un fetch async real
  useEffect(() => { fetchInsumosIngredientes(); }, [fetchInsumosIngredientes]);

  /** Refresca TODO: página actual + métricas + catálogo de insumos.
   *  Usar tras cualquier mutación (guardar receta, crear variante,
   *  crear insumo cruzado desde el wizard, soft-delete). */
  const cargarDatos = useCallback(async () => {
    await Promise.all([fetchRecetasPagina(), fetchMetricas(), fetchInsumosIngredientes()]);
  }, [fetchRecetasPagina, fetchMetricas, fetchInsumosIngredientes]);

  // ── SOFT DELETE ───────────────────────────────────────────────
  const handleEliminar = useCallback(async (id, nombre) => {
    setActionLoading(true);
    try {
      await eliminarRecetaLogica(id);
      toast.success(`Receta "${nombre}" retirada del recetario.`);
      await cargarDatos();
    } catch (err) {
      toast.error(err.message || 'Error al retirar la receta del recetario.');
    } finally {
      setActionLoading(false);
    }
  }, [cargarDatos, toast]);

  return {
    recetas, totalFiltrado, insumos,
    loading, actionLoading,
    metricas, metricasLoading,
    pagina, setPagina,
    setBusqueda, categoria, setCategoria,
    cargarDatos, handleEliminar,
  };
};
/* [END OF MODIFICATION]: useRecetas.js — migrado a
   obtener_recetas_paginado + obtener_metricas_recetario.
   fetchInsumosParaReceta se mantiene aparte, sin paginar. `cargarDatos`
   preserva su nombre y su rol de "refrescar todo" para no romper
   ningún consumidor existente (useRecetaWizard, RecetaCard, flujo de
   creación cruzada de insumos). */