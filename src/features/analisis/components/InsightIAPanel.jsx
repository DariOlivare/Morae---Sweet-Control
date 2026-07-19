/* [FILE]: src/features/analisis/components/InsightIAPanel.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: BugFix — agrega prop `generando` + shimmer, la sesión anterior lo había implementado sobre un componente huérfano (InsightIA.jsx) que nunca estuvo en el barrel real
*/
import { Sparkles, X } from 'lucide-react';

export function InsightIAPanel({ insight, generando, onLimpiar }) {
  if (generando) {
    return (
      <div
        className="p-4 rounded-md morae-enter flex items-start gap-3 animate-pulse"
        style={{ backgroundColor: 'rgba(193,112,96,0.08)', border: '1px solid var(--morae-border)' }}
      >
        <Sparkles size={16} strokeWidth={1.8} className="shrink-0 mt-0.5" style={{ color: 'var(--morae-terracota)', opacity: 0.5 }} />
        <div className="flex-1 space-y-2 py-0.5">
          <div className="h-3 rounded" style={{ width: '95%', backgroundColor: 'var(--morae-border-soft)' }} />
          <div className="h-3 rounded" style={{ width: '80%', backgroundColor: 'var(--morae-border-soft)' }} />
          <div className="h-3 rounded" style={{ width: '60%', backgroundColor: 'var(--morae-border-soft)' }} />
        </div>
      </div>
    );
  }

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
/* [END OF MODIFICATION]: agrega generando + shimmer de 3 barras —
   mismo bloque que ya se había validado visualmente, ahora sobre el
   componente REAL que consume AnalisisDatos.jsx. className/padding
   preservados exactos del original (sin mt-3 en el contenedor porque
   ese espaciado ahora lo controla el padre vía gap, ver AnalisisDatos.jsx). */