/* [FILE]: src/features/analisis/hooks/useInsightIA.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo hook, orquesta el flujo de Insight IA
*/
import { useState, useCallback } from 'react';
import { useToast } from '@/shared/components/Toast';
import { generarInsightAnalisis } from '@/services/iaService';

export function useInsightIA() {
  const { toast } = useToast();
  const [insight, setInsight]       = useState(null);
  const [generando, setGenerando]   = useState(false);

  const solicitarInsight = useCallback(async (datos, rangoTexto) => {
    if (!datos?.financiero) {
      toast.warning('No hay datos suficientes en este rango para generar un análisis.');
      return;
    }
    setGenerando(true);
    try {
      const resumen = await generarInsightAnalisis({
        rango_texto:             rangoTexto,
        financiero:              datos.financiero,
        financiero_previo:       datos.financiero_previo,
        top_recetas_rentables:   datos.top_recetas_rentables,
        top_recetas_producidas:  datos.top_recetas_producidas,
        mix_categoria:           datos.mix_categoria,
        alertas_inventario:      datos.alertas_inventario,
      });
      setInsight(resumen);
    } catch (err) {
      toast.error(err.message || 'Error al generar el análisis.');
    } finally {
      setGenerando(false);
    }
  }, [toast]);

  const limpiarInsight = useCallback(() => setInsight(null), []);

  return { insight, generando, solicitarInsight, limpiarInsight };
}
/* [END OF MODIFICATION]: useInsightIA.js — nuevo hook */