/* [FILE]: src/shared/hooks/useModalAccesible.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo hook, Fase 2 de WCAG 2.1 AA (focus trap + escape + retorno de foco)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Resuelve los 4 criterios críticos documentados en
 *    Fase-3.1-Inventario-WCAG.md para los 15 modales/drawers del
 *    proyecto, en un solo hook reutilizable:
 *    [A] role="dialog"/aria-modal/aria-labelledby — expone titleId
 *        para que el consumidor lo enlace, no lo fuerza aquí (cada
 *        modal tiene su propio <h2>/<h3> de título).
 *    [B] Focus trap — Tab/Shift+Tab cíclico dentro de containerRef.
 *    [C] Escape cierra + devuelve el foco al elemento que abrió el modal.
 *    [D] Foco inicial al primer elemento enfocable del contenedor.
 *
 *    Integración mecánica en cada modal existente:
 *      const { containerRef, titleId } = useModalAccesible(isOpen, onClose);
 *      // en el <div> del panel (no el overlay):
 *      ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId}
 *      // en el <h2>/<h3> de título existente:
 *      id={titleId}
 * ------------------------------------------------------------
 */
import { useEffect, useRef, useId } from 'react';

const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * @param {boolean} isOpen
 * @param {Function} onClose
 * @returns {{ containerRef: React.RefObject, titleId: string }}
 */
export function useModalAccesible(isOpen, onClose) {
  const containerRef      = useRef(null);
  const elementoPrevioRef  = useRef(null);
  const titleId            = useId();

  useEffect(() => {
    if (!isOpen) return;

    elementoPrevioRef.current = document.activeElement;
    const container = containerRef.current;
    if (!container) return;

    // ── Foco inicial — primer elemento enfocable, o el contenedor mismo ──
    const enfocablesIniciales = container.querySelectorAll(SELECTOR_ENFOCABLES);
    if (enfocablesIniciales.length > 0) {
      enfocablesIniciales[0].focus();
    } else {
      container.setAttribute('tabindex', '-1');
      container.focus();
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
        return;
      }

      if (e.key !== 'Tab') return;

      const enfocables = Array.from(container.querySelectorAll(SELECTOR_ENFOCABLES));
      if (enfocables.length === 0) return;

      const primero = enfocables[0];
      const ultimo  = enfocables[enfocables.length - 1];

      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // Retorno de foco — solo si el elemento previo sigue en el DOM
      if (elementoPrevioRef.current?.focus && document.contains(elementoPrevioRef.current)) {
        elementoPrevioRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  return { containerRef, titleId };
}
/* [END OF MODIFICATION]: useModalAccesible.js — nuevo hook, cero
   dependencias nuevas. Cubre [A] (expone titleId), [B] (focus trap
   Tab/Shift+Tab), [C] (Escape + retorno de foco), [D] (foco inicial). */