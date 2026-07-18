/* [FILE]: src/features/recetario/hooks/useVistaPreviaIdea.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: SecurityReview + CodeReview — DT-16 Etapa C, hook nuevo
*/
/**
 * @module recetario/hooks/useVistaPreviaIdea
 * @description Al abrir la vista previa de una idea generada por IA,
 * dispara en paralelo: (1) generación de imagen bajo demanda, (2)
 * matching de cada ingrediente contra el catálogo real de insumos
 * (vía buscar_insumos_similares, reutilizada tal cual — mismo umbral
 * ya verificado). Ambos son fail-safe: un error en cualquiera de los
 * dos NO rompe la vista previa completa, solo esa pieza queda vacía/
 * sin coincidencia. vigenteRef evita que una respuesta tardía de una
 * idea ya cerrada sobrescriba el estado de la siguiente.
 */
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/backend/supabaseClient';
import { generarImagenReceta } from '@/services/iaService';

export function useVistaPreviaIdea(idea) {
  const [cantidadDeseada, setCantidadDeseada]           = useState(idea?.cantidad_base ?? 1);
  const [imagenUrl, setImagenUrl]                       = useState(null);
  const [cargandoImagen, setCargandoImagen]             = useState(false);
  const [ingredientesConMatch, setIngredientesConMatch] = useState([]);
  const [cargandoMatching, setCargandoMatching]         = useState(false);
  const vigenteRef = useRef(true);

  useEffect(() => {
    vigenteRef.current = true;
    if (!idea) return undefined;

    setCantidadDeseada(idea.cantidad_base ?? 1);
    setImagenUrl(null);
    setIngredientesConMatch([]);

    // ── Imagen — bajo demanda, fail-safe (sin imagen no bloquea la vista previa) ──
    setCargandoImagen(true);
    generarImagenReceta({ nombre: idea.nombre, categoria: idea.categoria, descripcion: idea.descripcion })
      .then(url => { if (vigenteRef.current) setImagenUrl(url); })
      .catch(() => { /* silencioso — la vista previa funciona igual sin imagen */ })
      .finally(() => { if (vigenteRef.current) setCargandoImagen(false); });

    // ── Matching — un buscar_insumos_similares por ingrediente, en paralelo ──
    setCargandoMatching(true);
    Promise.all(
      (idea.ingredientes || []).map(async (ing) => {
        try {
          const { data, error } = await supabase.rpc('buscar_insumos_similares', {
            p_nombre_buscado: ing.nombre,
            p_limite: 1,
          });
          if (error) throw error;
          return { ...ing, match: data?.[0] ?? null };
        } catch {
          return { ...ing, match: null }; // fail-safe — este ingrediente queda sin coincidencia
        }
      })
    ).then(resultado => { if (vigenteRef.current) setIngredientesConMatch(resultado); })
     .finally(() => { if (vigenteRef.current) setCargandoMatching(false); });

    return () => { vigenteRef.current = false; };
  }, [idea]);

  const factor = idea?.cantidad_base > 0 ? cantidadDeseada / idea.cantidad_base : 1;

  const ingredientesEscalados = ingredientesConMatch.map(ing => ({
    ...ing,
    cantidad_escalada: parseFloat((ing.cantidad_requerida * factor).toFixed(2)),
  }));

  const matchedCount   = ingredientesEscalados.filter(i => i.match).length;
  const puedeExportar  = matchedCount > 0 && !cargandoMatching;

  return {
    cantidadDeseada, setCantidadDeseada,
    imagenUrl, cargandoImagen,
    ingredientesEscalados, cargandoMatching,
    matchedCount, puedeExportar,
  };
}
/* [END OF MODIFICATION]: useVistaPreviaIdea.js — nuevo hook. Matching
   perezoso (solo al abrir la vista previa, nunca para todo el lote),
   escalado proporcional por cantidad deseada, gating de exportación
   basado en matchedCount > 0. */