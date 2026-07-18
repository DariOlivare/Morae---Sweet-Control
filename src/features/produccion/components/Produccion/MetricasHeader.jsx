/* [FILE]: src/features/produccion/components/Produccion/MetricasHeader.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Unificación con patrón border-left de Insumos/Recetas
*/
import { Layers, Clock, TrendingUp, Percent } from 'lucide-react';

export default function MetricasHeader({ metricas, cargando }) {
  const fmt = (n) => `$${Number(n ?? 0).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;
  const deltaMargen = (metricas?.margen_promedio ?? 0) - (metricas?.margen_ayer ?? 0);

  const kpis = [
    { label: 'Lotes activos',    valor: metricas?.lotes_activos ?? 0, sub: `${metricas?.lotes_cierran_hoy ?? 0} cierran hoy`, icon: Layers },
    { label: 'En producción',    valor: metricas?.lotes_sin_ventas ?? 0, sub: 'recién registrados', icon: Clock },
    { label: 'Vendido hoy',      valor: fmt(metricas?.ingreso_hoy), sub: `${metricas?.unidades_hoy ?? 0} unidades`, icon: TrendingUp },
    {
      label: 'Margen promedio', valor: `${metricas?.margen_promedio ?? 0}%`, icon: Percent,
      sub: deltaMargen === 0 ? 'igual que ayer' : `${deltaMargen > 0 ? '+' : ''}${deltaMargen.toFixed(1)} pts vs ayer`,
      colorSub: deltaMargen > 0 ? 'var(--morae-success-text)' : deltaMargen < 0 ? 'var(--morae-error-text)' : 'var(--morae-text-muted)',
    },
  ];

  if (cargando) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="py-2 pl-6 animate-pulse" style={{ borderLeft: '2px solid var(--morae-border)' }}>
          <div className="h-3 rounded w-20 mb-3" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
          <div className="h-7 rounded w-16" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {kpis.map(kpi => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.label}
            className="flex items-center justify-between gap-3 py-2 pl-6 transition-colors"
            style={{ borderLeft: '2px solid var(--morae-border)' }}
            onMouseEnter={e => e.currentTarget.style.borderLeftColor = 'var(--morae-terracota)'}
            onMouseLeave={e => e.currentTarget.style.borderLeftColor = 'var(--morae-border)'}
          >
            <div>
              <p className="data-label-morae mb-1">{kpi.label}</p>
              <p className="font-playfair text-3xl sm:text-4xl" style={{ color: 'var(--morae-espresso)' }}>{kpi.valor}</p>
              <p className="text-xs mt-1" style={{ color: kpi.colorSub ?? 'var(--morae-terracota)' }}>{kpi.sub}</p>
            </div>
            <div
              className="grid shrink-0 place-items-center rounded-full"
              style={{ width: 36, height: 36, backgroundColor: 'var(--morae-secondary)' }}
            >
              <Icon size={15} strokeWidth={1.6} style={{ color: 'var(--morae-terracota)' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
/* [END OF MODIFICATION]: MetricasHeader v3.1 — border-left con hover unificado */