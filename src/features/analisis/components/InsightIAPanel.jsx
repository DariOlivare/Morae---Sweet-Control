/* [FILE]: src/features/analisis/components/InsightIAPanel.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extraído de InsightIA.jsx, panel de resultado independiente del botón
*/
import { Sparkles, X } from 'lucide-react';

export function InsightIAPanel({ insight, onLimpiar }) {
  if (!insight) return null;

  return (
    <div
      className="p-4 rounded-md morae-enter flex items-start gap-3"
      style={{ backgroundColor: 'rgba(193,112,96,0.08)', border: '1px solid var(--morae-border)' }}
    >
      <Sparkles size={16} strokeWidth={1.8} className="shrink-0 mt-0.5" style={{ color: 'var(--morae-terracota)' }} />
      <p className="flex-1 text-sm leading-relaxed" style={{ color: 'var(--morae-espresso)' }}>{insight}</p>
      <button type="button" onClick={onLimpiar} aria-label="Cerrar" style={{ color: 'var(--morae-text-muted)' }}>
        <X size={14} strokeWidth={1.8} />
      </button>
    </div>
  );
}
/* [END OF MODIFICATION]: InsightIAPanel.jsx — nuevo componente, solo el resultado */