/* [FILE]: src/features/analisis/components/TopRecetasCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — agrega badge de riesgo cuando tendencia_pct cae por debajo del umbral
*/
import { ArrowUp, ArrowDown, TriangleAlert } from 'lucide-react';
import { UMBRAL_TENDENCIA_RIESGO } from '../constants';

export function TopRecetasCard({ titulo, items = [], formatoValor, loading }) {
  if (loading) return (
    <div className="card-morae p-5 space-y-2 animate-pulse">
      <div className="h-4 rounded w-32 mb-3" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
      {[...Array(3)].map((_, i) => <div key={i} className="h-8 rounded" style={{ backgroundColor: 'var(--morae-border-soft)' }} />)}
    </div>
  );

  return (
    <div className="card-morae p-5">
      <h2 className="font-serif text-lg mb-4" style={{ color: 'var(--morae-espresso)' }}>{titulo}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-center py-6" style={{ color: 'var(--morae-text-muted)' }}>
          Sin datos en este rango de fechas.
        </p>
      ) : (
        <div className="space-y-1.5">
          {items.map((item, i) => {
            const enRiesgo = item.tendencia_pct !== null && item.tendencia_pct !== undefined
              && item.tendencia_pct <= UMBRAL_TENDENCIA_RIESGO;

            return (
              <div
                key={item.receta_id}
                className="flex items-center gap-3 py-2 px-2 -mx-2 rounded-md morae-enter"
                style={{
                  borderTop: i > 0 ? '1px solid var(--morae-border-soft)' : 'none',
                  animationDelay: `${i * 60}ms`,
                  backgroundColor: enRiesgo ? 'var(--morae-error-bg)' : 'transparent',
                }}
              >
                <span className="data-label-morae w-4">{i + 1}</span>
                <span className="text-lg">{item.icono || '🍰'}</span>
                <span className="flex-1 text-sm font-medium truncate" style={{ color: 'var(--morae-espresso)' }}>{item.nombre}</span>

                {enRiesgo && (
                  <span
                    title={`Cayó ${Math.abs(item.tendencia_pct)}% vs el período anterior`}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-1.5 py-0.5 rounded shrink-0"
                    style={{ backgroundColor: 'var(--morae-error-text)', color: 'white' }}
                  >
                    <TriangleAlert size={11} strokeWidth={2} />
                    En riesgo
                  </span>
                )}

                {item.tendencia_pct !== null && item.tendencia_pct !== undefined && (
                  <span
                    className="inline-flex items-center gap-0.5 text-xs font-medium shrink-0"
                    style={{ color: item.tendencia_pct >= 0 ? 'var(--morae-success-text)' : 'var(--morae-error-text)' }}
                  >
                    {item.tendencia_pct >= 0
                      ? <ArrowUp size={10} strokeWidth={2.4} />
                      : <ArrowDown size={10} strokeWidth={2.4} />}
                    {Math.abs(item.tendencia_pct)}%
                  </span>
                )}

                <span className="text-sm font-semibold shrink-0" style={{ color: 'var(--morae-terracota)' }}>
                  {formatoValor(item)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
/* [END OF MODIFICATION]: TopRecetasCard.jsx — agrega badge "En riesgo" (ícono + fondo warning en la fila
   completa) cuando tendencia_pct <= UMBRAL_TENDENCIA_RIESGO (-30% por defecto). Coexiste con el badge de
   tendencia normal (↑/↓%) que ya existía — no lo reemplaza, se suma como señal visual más agresiva. */