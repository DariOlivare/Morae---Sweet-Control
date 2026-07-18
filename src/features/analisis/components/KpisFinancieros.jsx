/* [FILE]: src/features/analisis/components/KpisFinancieros.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — agrega TooltipMorae aclarando la fórmula real de margen_promedio
*/
import { DeltaBadge } from './DeltaBadge';
import { calcularDeltaPorcentual } from '../utils/analisisCalculos';
import { COLORES_ACENTO } from '@/features/recetario';
import { TooltipMorae } from '@/shared/components/TooltipMorae';

export function KpisFinancieros({ financiero, financieroPrevio, loading }) {
  const fmt = (n) => `$${Number(n ?? 0).toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  if (loading) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="py-2 pl-6 animate-pulse" style={{ borderLeft: '2px solid var(--morae-border-soft)' }}>
          <div className="h-3 rounded w-24 mb-3" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
          <div className="h-8 rounded w-20" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
        </div>
      ))}
    </div>
  );

  const gananciaPositiva = (financiero?.ganancia_total ?? 0) >= 0;

  const kpis = [
    {
      label: 'Ingresos', valor: fmt(financiero?.ingresos_total),
      delta: calcularDeltaPorcentual(financiero?.ingresos_total ?? 0, financieroPrevio?.ingresos_total),
      colorBase: 'var(--morae-terracota)',
    },
    {
      label: 'Ganancia realizada', valor: fmt(financiero?.ganancia_total),
      color: gananciaPositiva ? 'var(--morae-success-text)' : 'var(--morae-error-text)',
      colorBase: gananciaPositiva ? 'var(--morae-success-text)' : 'var(--morae-error-text)',
      delta: calcularDeltaPorcentual(financiero?.ganancia_total ?? 0, financieroPrevio?.ganancia_total),
    },
    {
      label: 'Margen promedio', valor: `${financiero?.margen_promedio ?? 0}%`,
      delta: calcularDeltaPorcentual(financiero?.margen_promedio ?? 0, financieroPrevio?.margen_promedio),
      colorBase: 'var(--morae-vino)',
      tooltip: 'Ganancia ÷ Costo (markup sobre costo) — no es ganancia ÷ ingresos.',
    },
    {
      label: 'Lotes en el rango', valor: financiero?.total_lotes ?? 0, delta: null,
      colorBase: COLORES_ACENTO[2],
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {kpis.map((kpi, index) => (
        <div
          key={kpi.label}
          className="relative py-2 pl-6 transition-all duration-200 morae-enter rounded-r-sm"
          style={{ borderLeft: `2px solid var(--morae-border)`, animationDelay: `${index * 60}ms` }}
          onMouseEnter={e => { e.currentTarget.style.borderLeftColor = kpi.colorBase; }}
          onMouseLeave={e => { e.currentTarget.style.borderLeftColor = 'var(--morae-border)'; }}
        >
          <p className="data-label-morae mb-1 flex items-center gap-1.5">
            {kpi.label}
            {kpi.tooltip && (
              <TooltipMorae texto={kpi.tooltip} posicion="bottom">
                <span
                  aria-label={`Aclaración: ${kpi.tooltip}`}
                  tabIndex={0}
                  className="inline-flex items-center justify-center rounded-full cursor-help"
                  style={{ width: 13, height: 13, border: '1px solid var(--morae-text-muted)', fontSize: 9, color: 'var(--morae-text-muted)', lineHeight: 1 }}
                >
                  ?
                </span>
              </TooltipMorae>
            )}
          </p>
          <p className="font-playfair text-3xl sm:text-4xl mb-1" style={{ color: kpi.color ?? 'var(--morae-espresso)' }}>
            {kpi.valor}
          </p>
          {kpi.delta !== null && <DeltaBadge valor={kpi.delta} />}
        </div>
      ))}
    </div>
  );
}
/* [END OF MODIFICATION]: KpisFinancieros.jsx — TooltipMorae reutilizado (sin componente nuevo), aclara
   que margen_promedio = ganancia/costo, no ganancia/ingresos. tabIndex=0 en el ícono para que sea
   accesible por teclado, no solo hover de mouse. */