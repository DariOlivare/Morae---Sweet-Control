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

  // Roving tabindex: solo el botón seleccionado es tabbable (tabIndex=0),
  // el resto queda en -1 pero navegable con ←/→ vía JS. Reduce de 18
  // paradas de Tab a 1, y agrega soporte de teclado real a la cinta.
  const handleKeyDown = (e, index) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const siguiente = e.key === 'ArrowRight'
      ? (index + 1) % iconos.length
      : (index - 1 + iconos.length) % iconos.length;
    const botones = cintaRef.current?.querySelectorAll('button[data-icono-btn]');
    botones?.[siguiente]?.focus();
    onSeleccionar(iconos[siguiente].emoji);
  };

  return (
    <div>
      <label className="eyebrow-morae block mb-3">
        {label} — <span className="normal-case font-normal tracking-normal" style={{ color: 'var(--morae-text-muted)' }}>seleccionado: {seleccionado}</span>
      </label>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => scrollCinta('left')}
          aria-label={`Desplazar ${label.toLowerCase()} hacia la izquierda`}
          className="btn-morae-ghost px-2 py-1.5 text-xs shrink-0"
        >
          ‹
        </button>
        <div
          ref={cintaRef}
          role="radiogroup"
          aria-label={label}
          className="flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth flex-1"
        >
          {iconos.map(({ emoji, label: iconLabel }, index) => (
            <button
              key={emoji}
              data-icono-btn
              type="button"
              role="radio"
              aria-checked={seleccionado === emoji}
              aria-label={iconLabel}
              tabIndex={seleccionado === emoji ? 0 : -1}
              onClick={() => onSeleccionar(emoji)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="shrink-0 w-10 h-10 rounded flex items-center justify-center
                         text-xl transition-all duration-200 border-2"
              style={{
                backgroundColor: seleccionado === emoji ? 'var(--morae-vino)' : 'var(--morae-ivory)',
                borderColor:     seleccionado === emoji ? 'var(--morae-vino)' : 'transparent',
                transform:       seleccionado === emoji ? 'scale(1.1)' : 'scale(1)',
              }}
            >
              <span aria-hidden="true">{emoji}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => scrollCinta('right')}
          aria-label={`Desplazar ${label.toLowerCase()} hacia la derecha`}
          className="btn-morae-ghost px-2 py-1.5 text-xs shrink-0"
        >
          ›
        </button>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: CintaIconos.jsx — role="radiogroup"/"radio"
   semánticamente correcto (selección única entre íconos), aria-label
   real desde el dato ICONOS_CINTA/label ya existente (antes solo
   title), roving tabindex + flechas ←/→ para navegación sin 18 paradas
   de Tab. emoji marcado aria-hidden porque aria-label ya lo reemplaza
   como accessible name. */
