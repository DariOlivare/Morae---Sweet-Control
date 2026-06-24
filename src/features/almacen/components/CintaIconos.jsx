/* [FILE]: src/features/almacen/components/CintaIconos.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoDrawer.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * @module almacen/components/CintaIconos
 * @description Cinta horizontal scrolleable de selección de ícono/emoji.
 * Diseñado genérico a propósito: WizardDrawer.jsx (recetario) tiene una
 * cinta funcionalmente equivalente (mismo patrón de scroll-ref + botones
 * ‹/›, solo difiere en scrollStep: 120px aquí vs 100px allá). Este
 * componente queda listo para unificarse con esa si se aprueba en una
 * sesión aparte — NO se mueve a shared/ ni se toca WizardDrawer.jsx en
 * este cambio, eso es cross-feature y excede el alcance de hoy
 * (solo InsumoDrawer.jsx).
 *
 * @param {object}   props
 * @param {Array<{emoji: string, label: string}>} props.iconos
 * @param {string}   props.seleccionado
 * @param {Function} props.onSeleccionar  - (emoji) => void
 * @param {number}   [props.scrollStep=120]
 * @param {string}   [props.label='Ícono']
 */
import { useRef } from 'react';

export function CintaIconos({ iconos, seleccionado, onSeleccionar, scrollStep = 120, label = 'Ícono' }) {
  const cintaRef = useRef(null);

  const scrollCinta = (dir) =>
    cintaRef.current?.scrollBy({ left: dir === 'left' ? -scrollStep : scrollStep, behavior: 'smooth' });

  return (
    <div>
      <label className="eyebrow-morae block mb-3">
        {label} — <span className="normal-case font-normal tracking-normal" style={{ color: 'var(--morae-text-muted)' }}>seleccionado: {seleccionado}</span>
      </label>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => scrollCinta('left')}
          className="btn-morae-ghost px-2 py-1.5 text-xs shrink-0"
        >
          ‹
        </button>
        <div
          ref={cintaRef}
          className="flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth flex-1"
        >
          {iconos.map(({ emoji, label: iconLabel }) => (
            <button
              key={emoji}
              type="button"
              title={iconLabel}
              onClick={() => onSeleccionar(emoji)}
              className="shrink-0 w-10 h-10 rounded flex items-center justify-center
                         text-xl transition-all duration-200 border-2"
              style={{
                backgroundColor: seleccionado === emoji
                  ? 'var(--morae-vino)'
                  : 'var(--morae-ivory)',
                borderColor: seleccionado === emoji
                  ? 'var(--morae-vino)'
                  : 'transparent',
                transform: seleccionado === emoji ? 'scale(1.1)' : 'scale(1)',
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => scrollCinta('right')}
          className="btn-morae-ghost px-2 py-1.5 text-xs shrink-0"
        >
          ›
        </button>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: CintaIconos.jsx — extraído sin cambios de
   comportamiento visual (scrollStep=120 preserva el valor original de
   InsumoDrawer.jsx). Parametrizado para reutilización futura con
   WizardDrawer.jsx, pendiente de aprobación aparte. */
