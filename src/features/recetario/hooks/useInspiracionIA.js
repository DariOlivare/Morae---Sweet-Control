/* [FILE]: src/features/recetario/hooks/useInspiracionIA.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-16 Etapa C: sin directivaLibre, mismo patrón de estado
*/
import { useState, useCallback } from 'react';
import { useToast } from '@/shared/components/Toast';
import { sugerirIdeasReceta } from '@/services/iaService';
import { CANTIDAD_IDEAS_DEFAULT } from '../constants';

const FILTROS_INICIALES = {
  categoria:     'Todos',
  temporada:     '',
  dificultad:    '',
  ocasion:       '',
  cantidadIdeas: CANTIDAD_IDEAS_DEFAULT,
};

export function useInspiracionIA() {
  const { toast } = useToast();
  const [filtros, setFiltros]     = useState(FILTROS_INICIALES);
  const [ideas, setIdeas]         = useState([]);
  const [generando, setGenerando] = useState(false);

  const handleFiltroChange = useCallback((campo, valor) => {
    setFiltros(prev => ({ ...prev, [campo]: valor }));
  }, []);

  const generarIdeas = useCallback(async () => {
    setGenerando(true);
    try {
      const resultado = await sugerirIdeasReceta({
        cantidadIdeas: Number(filtros.cantidadIdeas),
        categoria:     filtros.categoria !== 'Todos' ? filtros.categoria : undefined,
        temporada:     filtros.temporada || undefined,
        dificultad:    filtros.dificultad || undefined,
        ocasion:       filtros.ocasion || undefined,
      });
      setIdeas(resultado);
    } catch (err) {
      toast.error(err.message || 'Error al generar ideas.');
      setIdeas([]);
    } finally {
      setGenerando(false);
    }
  }, [filtros, toast]);

  const resetInspiracion = useCallback(() => {
    setFiltros(FILTROS_INICIALES);
    setIdeas([]);
  }, []);

  return {
    filtros, handleFiltroChange,
    ideas, generando,
    generarIdeas, resetInspiracion,
  };
}
/* [END OF MODIFICATION]: useInspiracionIA.js — directivaLibre eliminado
   por completo, resto del contrato sin cambios. */