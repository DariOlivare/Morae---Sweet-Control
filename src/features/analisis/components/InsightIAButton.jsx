/* [FILE]: src/features/analisis/components/InsightIAButton.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extraído de InsightIA.jsx, separa botón de panel de resultado
*/
import { Sparkles } from 'lucide-react';

export function InsightIAButton({ generando, disabled, onSolicitar }) {
  return (
    <button
      type="button"
      onClick={onSolicitar}
      disabled={generando || disabled}
      className="btn-morae-ghost flex items-center gap-1.5 text-xs disabled:opacity-40"
      style={{ border: '1px solid var(--morae-border)', color: 'var(--morae-terracota)' }}
    >
      <Sparkles size={13} strokeWidth={1.8} />
      {generando ? 'Analizando...' : 'Insight IA'}
    </button>
  );
}
/* [END OF MODIFICATION]: InsightIAButton.jsx — nuevo componente, solo el disparador */