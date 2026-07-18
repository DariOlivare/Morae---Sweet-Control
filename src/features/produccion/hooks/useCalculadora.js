/* [FILE]: src/features/produccion/hooks/useCalculadora.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — fix completo del bug showToast → toast
*/
import { useState, useCallback } from 'react';
import { useToast } from '@/shared/components/Toast';
import { parseSupabaseError } from '@/shared/utils/parseSupabaseError';
import {
  fetchRecetasActivas, verificarStock,
  calcularCosto, registrarLote,
} from '../services/produccionService';
import {
  MODO_PRECIO, MAX_SIMULACIONES, STORAGE_KEY_SIMULACIONES,
} from '../constants';

const FORM_INICIAL = {
  recetaId:        null,
  receta:          null,
  unidades:        1,
  modo:            MODO_PRECIO.PORCENTAJE,
  margenPorcentaje: 30,
  precioExacto:    '',
};

function guardarSimulacion(simulacion) {
  try {
    const prev = JSON.parse(localStorage.getItem(STORAGE_KEY_SIMULACIONES) ?? '[]');
    const nuevas = [simulacion, ...prev].slice(0, MAX_SIMULACIONES);
    localStorage.setItem(STORAGE_KEY_SIMULACIONES, JSON.stringify(nuevas));
  } catch { /* localStorage no disponible — ignorar silenciosamente */ }
}

// ── Funciones puras de cálculo — sin red, exportadas para test unitario ──
// Mismo patrón que calcularSimilitud en useInsumoForm.js: extraídas del
// cuerpo del hook para ser testeables de forma aislada, sin mockear
// produccionService.js. M05 (Producción) tuvo el mayor historial de bugs
// de cálculo esta sesión (5 RPCs con el mismo patrón de error) — esta
// lógica del lado del cliente merece la misma cobertura.

/**
 * Calcula el precio de venta unitario según el modo activo.
 * @param {object} params
 * @param {number} params.costoUnit - costo por unidad (0 si aún no hay datos)
 * @param {string} params.modo - MODO_PRECIO.PORCENTAJE | MODO_PRECIO.EXACTO
 * @param {number} params.margenPorcentaje - usado solo en modo PORCENTAJE
 * @param {string|number} params.precioExacto - usado solo en modo EXACTO
 * @returns {number} precio unitario redondeado a 2 decimales, nunca NaN
 */
export const calcularPrecioUnitario = ({ costoUnit, modo, margenPorcentaje, precioExacto }) => {
  if (modo === MODO_PRECIO.PORCENTAJE) {
    return costoUnit > 0
      ? parseFloat((costoUnit * (1 + margenPorcentaje / 100)).toFixed(2))
      : 0;
  }
  return parseFloat(precioExacto) || 0;
};

/**
 * Determina si el stock disponible alcanza para producir el lote.
 * @param {Array<{alcanza: boolean}>} stockInfo
 * @returns {boolean} false si stockInfo está vacío (sin datos aún) o si
 *   algún ingrediente no alcanza
 */
export const calcularStockAlcanza = (stockInfo) =>
  stockInfo.length > 0 && stockInfo.every(i => i.alcanza);

export function useCalculadora() {
  const { toast } = useToast();

  const [recetas,          setRecetas]          = useState([]);
  const [form,             setForm]             = useState(FORM_INICIAL);
  const [stockInfo,        setStockInfo]        = useState([]);
  const [costoInfo,        setCostoInfo]        = useState([]);
  const [cargandoRecetas,  setCargandoRecetas]  = useState(false);
  const [cargandoCalculo,  setCargandoCalculo]  = useState(false);
  const [registrando,      setRegistrando]      = useState(false);
  const [simulaciones,     setSimulaciones]     = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_SIMULACIONES) ?? '[]');
    } catch { return []; }
  });

  const cargarRecetas = useCallback(async () => {
    setCargandoRecetas(true);
    try {
      const data = await fetchRecetasActivas();
      setRecetas(data);
    } catch {
      toast.error('No se pudieron cargar las recetas');
    } finally {
      setCargandoRecetas(false);
    }
  }, [toast]);

  const recalcular = useCallback(async (recetaId, unidades) => {
    if (!recetaId || unidades < 1) return;
    setCargandoCalculo(true);
    try {
      const [stock, costo] = await Promise.all([
        verificarStock(recetaId, unidades),
        calcularCosto(recetaId, unidades),
      ]);
      setStockInfo(stock);
      setCostoInfo(costo);
    } catch {
      toast.error('Error al calcular costos');
    } finally {
      setCargandoCalculo(false);
    }
  }, [toast]);

  const seleccionarReceta = useCallback(async (receta) => {
    const next = { ...FORM_INICIAL, recetaId: receta.id, receta, unidades: receta.cantidad_base };
    setForm(next);
    setCostoInfo([]);
    setStockInfo([]);
    await recalcular(receta.id, receta.cantidad_base);
  }, [recalcular]);

  const actualizarUnidades = useCallback((valor) => {
    const unidades = Math.max(1, parseInt(valor) || 1);
    setForm(f => ({ ...f, unidades }));
    if (form.recetaId) recalcular(form.recetaId, unidades);
  }, [form.recetaId, recalcular]);

  const cambiarModo = useCallback((modo) => {
    setForm(f => ({ ...f, modo }));
  }, []);

  const precioUnitario = calcularPrecioUnitario({
    costoUnit:        costoInfo[0]?.costo_por_unidad ?? 0,
    modo:             form.modo,
    margenPorcentaje: form.margenPorcentaje,
    precioExacto:     form.precioExacto,
  });

  const stockAlcanza = calcularStockAlcanza(stockInfo);

  const guardarComoSimulacion = useCallback(() => {
    if (!form.receta || costoInfo.length === 0) return;
    const sim = {
      id:            Date.now(),
      fecha:         new Date().toISOString(),
      recetaId:      form.receta.id,
      recetaNombre:  form.receta.nombre,
      porcionesBase: form.receta.cantidad_base,
      icono:         form.receta.icono,
      unidades:      form.unidades,
      costoTotal:    costoInfo[0]?.costo_total_produccion ?? 0,
      precioUnit:    precioUnitario,
      margen:        form.modo === MODO_PRECIO.PORCENTAJE ? form.margenPorcentaje : null,
    };
    guardarSimulacion(sim);
    setSimulaciones(prev => [sim, ...prev].slice(0, MAX_SIMULACIONES));
    toast.success('Simulación guardada');
  }, [form, costoInfo, precioUnitario, toast]);

  const ejecutarRegistroLote = useCallback(async (notas = null) => {
    if (!stockAlcanza) {
      toast.error('Stock insuficiente para registrar este lote');
      return null;
    }
    setRegistrando(true);
    try {
      const resultado = await registrarLote({
        recetaId:        form.recetaId,
        unidades:        form.unidades,
        precioUnitario,
        margenPorcentaje: form.modo === MODO_PRECIO.PORCENTAJE ? form.margenPorcentaje : null,
        notas,
      });
      toast.success(`Lote registrado — ${form.unidades} unidades de ${form.receta.nombre}`);
      setForm(FORM_INICIAL);
      setCostoInfo([]);
      setStockInfo([]);
      return resultado;
    } catch (err) {
      toast.error(parseSupabaseError(err.message, 'produccion'));
      return null;
    } finally {
      setRegistrando(false);
    }
  }, [form, precioUnitario, stockAlcanza, toast]);

  return {
    recetas, form, stockInfo, costoInfo, simulaciones,
    cargandoRecetas, cargandoCalculo, registrando,
    precioUnitario, stockAlcanza,
    cargarRecetas, seleccionarReceta,
    actualizarUnidades, cambiarModo,
    setForm,
    guardarComoSimulacion,
    ejecutarRegistroLote,
  };
}
/* [END OF MODIFICATION]: useCalculadora — todos los showToast convertidos a toast.x() */