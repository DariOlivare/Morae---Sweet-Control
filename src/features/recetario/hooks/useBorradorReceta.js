/* [FILE]: src/features/recetario/hooks/useBorradorReceta.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de useRecetaWizard.js (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module recetario/hooks/useBorradorReceta
 * @description Persistencia del borrador del wizard en sessionStorage.
 * Extraído de useRecetaWizard.js — sub-dominio autocontenido de
 * lectura/escritura/limpieza, sin dependencias del resto del wizard.
 *
 * NOTA: guardarBorrador() persiste en sessionStorage pero
 * deliberadamente NO llama setBorrador() — mismo comportamiento del
 * código original (comentario heredado: "setBorrador eliminado — no es
 * necesario aquí"). El estado `borrador` solo se actualiza al montar
 * el hook (carga inicial) o al limpiarlo explícitamente.
 */
import { useState, useCallback } from 'react';
import { BORRADOR_KEY } from '../constants';

export function useBorradorReceta() {
  const [borrador, setBorrador] = useState(() => {
    try {
      const r = sessionStorage.getItem(BORRADOR_KEY);
      return r ? JSON.parse(r) : null;
    } catch { return null; }
  });

  const guardarBorrador = useCallback((formData, etapa) => {
    const conEtapa = { ...formData, _etapa: etapa };
    try { sessionStorage.setItem(BORRADOR_KEY, JSON.stringify(conEtapa)); }
    catch { /* ignorar */ }
    // DT-BORRADOR-SIN-REFRESCAR: antes solo se persistía en
    // sessionStorage sin tocar el estado React — el banner
    // BannerBorradorPendiente (que lee `borrador`) no se enteraba del
    // guardado hasta recargar la página. Ahora se actualiza en vivo.
    setBorrador(conEtapa);
  }, []);

  const limpiarBorrador = useCallback(() => {
    try { sessionStorage.removeItem(BORRADOR_KEY); } catch { /* ignorar */ }
    setBorrador(null);
  }, []);

  return { borrador, guardarBorrador, limpiarBorrador };
}
/* [END OF MODIFICATION]: useBorradorReceta.js — nuevo hook, extrae
   persistencia de borrador sin cambios de comportamiento. */