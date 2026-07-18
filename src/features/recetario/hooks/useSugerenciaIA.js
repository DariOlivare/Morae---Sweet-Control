/* [FILE]: src/features/recetario/hooks/useSugerenciaIA.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de useRecetaWizard.js (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module recetario/hooks/useSugerenciaIA
 * @description Flujo completo de sugerencia de preparación vía IA
 * (DT-13) — solicitud, y confirmación/cancelación de sobrescritura si
 * ya había texto en `preparacion`. Extraído de useRecetaWizard.js como
 * sub-dominio autocontenido: recibe modoEdicion/recetaEditandoId/form
 * (solo lectura) y `setForm` (única escritura hacia el padre) como
 * dependencias explícitas — nada de pasar el hook completo del wizard
 * como prop única.
 *
 * @param {object} deps
 * @param {boolean} deps.modoEdicion
 * @param {string|null} deps.recetaEditandoId
 * @param {object} deps.form - se leen: ingredientes, nombre, categoria, tipoPresentacion, preparacion
 * @param {Function} deps.setForm
 */
import { useState, useCallback } from 'react';
import { useToast } from '@/shared/components/Toast';
import { fetchIngredientesReceta } from '@/services/recetasService';
import { sugerirPreparacionIA } from '@/services/iaService';

const formatearPasos = (pasos) =>
  pasos.map((paso, i) => `${i + 1}. ${paso}`).join('\n');

export function useSugerenciaIA({ modoEdicion, recetaEditandoId, form, setForm }) {
  const { toast } = useToast();
  const [sugiriendoIA, setSugiriendoIA]               = useState(false);
  const [sugerenciaPendiente, setSugerenciaPendiente] = useState(null);

  const solicitarSugerenciaIA = useCallback(async () => {
    setSugiriendoIA(true);
    try {
      let ingredientesParaIA;

      if (modoEdicion && recetaEditandoId) {
        // Modo edición: los ingredientes reales viven en la DB, no en
        // form.ingredientes (vacío a propósito). Fetch puntual, sin
        // tocar el estado del wizard.
        const filas = await fetchIngredientesReceta(recetaEditandoId);
        if (filas.length === 0) {
          toast.warning('Esta receta no tiene ingredientes registrados todavía.');
          return;
        }
        ingredientesParaIA = filas.map(fila => ({
          nombre:             fila.insumos.nombre,
          cantidad_requerida: fila.cantidad_requerida,
          unidad_medida:      fila.insumos.unidad_medida,
        }));
      } else {
        // Modo creación: usa los ingredientes ya agregados en la Etapa 2
        if (form.ingredientes.length === 0) {
          toast.warning('Agrega al menos un ingrediente antes de pedir sugerencias.');
          return;
        }
        ingredientesParaIA = form.ingredientes;
      }

      const pasos = await sugerirPreparacionIA({
        nombre:           form.nombre || 'Receta sin nombre',
        categoria:        form.categoria,
        tipoPresentacion: form.tipoPresentacion,
        ingredientes:     ingredientesParaIA,
      });

      const textoFormateado = formatearPasos(pasos);

      if (!form.preparacion.trim()) {
        setForm(prev => ({ ...prev, preparacion: textoFormateado }));
        toast.success('Sugerencia de preparación generada.');
      } else {
        setSugerenciaPendiente(textoFormateado);
      }
    } catch (err) {
      toast.error(err.message || 'Error al generar la sugerencia.');
    } finally {
      setSugiriendoIA(false);
    }
  }, [modoEdicion, recetaEditandoId, form.ingredientes, form.nombre, form.categoria, form.tipoPresentacion, form.preparacion, setForm, toast]);

  const confirmarSobrescrituraIA = useCallback(() => {
    if (!sugerenciaPendiente) return;
    setForm(prev => ({ ...prev, preparacion: sugerenciaPendiente }));
    setSugerenciaPendiente(null);
    toast.success('Preparación reemplazada con la sugerencia de IA.');
  }, [sugerenciaPendiente, setForm, toast]);

  const cancelarSobrescrituraIA = useCallback(() => {
    setSugerenciaPendiente(null);
  }, []);

  return {
    sugiriendoIA,
    sugerenciaPendiente,
    solicitarSugerenciaIA,
    confirmarSobrescrituraIA,
    cancelarSobrescrituraIA,
  };
}
/* [END OF MODIFICATION]: useSugerenciaIA.js — nuevo hook, extrae el
   flujo completo de DT-13 sin cambios de comportamiento. Mismos deps
   exactos en cada useCallback que la versión original inline. */