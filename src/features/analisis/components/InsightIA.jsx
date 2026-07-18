/* [FILE]: src/features/analisis/components/InsightIA.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — cierre de backlog UX #4: shimmer mientras se genera
*/
import { Sparkles, X } from 'lucide-react';

export function InsightIA({ insight, generando, onSolicitar, onLimpiar, disabled }) {
  return (
    <div>
      <button
        type="button"
        onClick={onSolicitar}
        disabled={generando || disabled}
        className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ color: 'var(--morae-terracota)', border: '1px solid var(--morae-border)' }}
      >
        <Sparkles size={13} strokeWidth={1.8} />
        {generando ? 'Analizando...' : 'Insight IA'}
      </button>

      {generando ? (
        <div
          className="mt-3 p-4 rounded-md morae-enter flex items-start gap-3 animate-pulse"
          style={{ backgroundColor: 'rgba(193,112,96,0.08)', border: '1px solid var(--morae-border)' }}
        >
          <Sparkles size={16} strokeWidth={1.8} className="shrink-0 mt-0.5" style={{ color: 'var(--morae-terracota)', opacity: 0.5 }} />
          <div className="flex-1 space-y-2 py-0.5">
            <div className="h-3 rounded" style={{ width: '95%', backgroundColor: 'var(--morae-border-soft)' }} />
            <div className="h-3 rounded" style={{ width: '80%', backgroundColor: 'var(--morae-border-soft)' }} />
            <div className="h-3 rounded" style={{ width: '60%', backgroundColor: 'var(--morae-border-soft)' }} />
          </div>
        </div>
      ) : insight ? (
        <div
          className="mt-3 p-4 rounded-md morae-enter flex items-start gap-3"
          style={{ backgroundColor: 'rgba(193,112,96,0.08)', border: '1px solid var(--morae-border)' }}
        >
          <Sparkles size={16} strokeWidth={1.8} className="shrink-0 mt-0.5" style={{ color: 'var(--morae-terracota)' }} />
          <p className="flex-1 text-sm leading-relaxed" style={{ color: 'var(--morae-espresso)' }}>{insight}</p>
          <button type="button" onClick={onLimpiar} aria-label="Cerrar" style={{ color: 'var(--morae-text-muted)' }}>
            <X size={14} strokeWidth={1.8} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
/* [END OF MODIFICATION]: agrega skeleton pulsante (3 barras, mismo
   patrón animate-pulse + var(--morae-border-soft) ya usado en KPIs/
   grids) mientras generando=true. El panel de insight anterior se
   oculta durante la regeneración (evita mostrar contenido viejo junto
   al shimmer) — reaparece limpio cuando llega la respuesta nueva. */