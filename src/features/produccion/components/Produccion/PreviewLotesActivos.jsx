/* [FILE]: src/features/produccion/components/Produccion/PreviewLotesActivos.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Versión compacta para columna angosta
*/
import { ESTADO_CONFIG } from '../../constants';

export default function PreviewLotesActivos({ lotes = [], cargando }) {
  const fmtFec = (iso) => iso ? new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }) : '—';

  if (cargando) return (
    <div className="card-morae p-4 space-y-3 animate-pulse">
      {[...Array(2)].map((_, i) => <div key={i} className="h-12 rounded" style={{ backgroundColor: 'var(--morae-border-soft)' }} />)}
    </div>
  );

  if (lotes.length === 0) return (
    <div className="card-morae p-6 text-center">
      <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>Aún no hay lotes activos.</p>
    </div>
  );

  return (
    <div className="card-morae divide-y" style={{ borderColor: 'var(--morae-border-soft)' }}>
      {lotes.map(lote => {
        const config = ESTADO_CONFIG[lote.estado] ?? ESTADO_CONFIG.sin_ventas;
        const pct = lote.unidades_producidas > 0 ? (lote.unidades_vendidas / lote.unidades_producidas) * 100 : 0;
        return (
          <div key={lote.id} className="p-4" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--morae-espresso)' }}>{lote.recetas?.nombre}</p>
                <p className="data-label-morae mt-0.5">{lote.codigo_lote} · {fmtFec(lote.fecha_produccion)}</p>
              </div>
              <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium border ${config.bg} ${config.border} ${config.texto}`}>
                {config.label}
              </span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--morae-border-soft)' }}>
              <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: '#10B981' }} />
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--morae-text-muted)' }}>
              {lote.unidades_vendidas}/{lote.unidades_producidas} vendidas
            </p>
          </div>
        );
      })}
    </div>
  );
}
/* [END OF MODIFICATION]: PreviewLotesActivos — lista compacta para la columna angosta de la Calculadora */