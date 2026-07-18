/* [FILE]: src/features/analisis/components/GraficoTendencia.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — agrega prop `vista`, delega a TablaTendencia cuando corresponde
*/
import {
  ComposedChart, LineChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { TablaTendencia } from './TablaTendencia';

export function GraficoTendencia({ tendencia = [], tendenciaPrevio = [], vista = 'barras', loading }) {
  if (loading) return <div className="card-morae p-5 animate-pulse" style={{ height: 320 }} />;

  if (tendencia.length === 0) return (
    <div className="card-morae p-5 flex items-center justify-center morae-enter morae-enter-delay-2" style={{ height: 320 }}>
      <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>
        Sin producción registrada en este rango de fechas.
      </p>
    </div>
  );

  const previoPorIndice = new Map(tendenciaPrevio.map(t => [t.dia_indice, t]));
  const dataCombinada = tendencia.map(t => ({
    fecha:            t.fecha,
    ingresos:         t.ingresos,
    unidades:         t.unidades,
    ingresos_previo:  previoPorIndice.get(t.dia_indice)?.ingresos ?? null,
  }));

  const fmtFecha = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });

  const tooltipFormatter = (value, name) => {
    if (name === 'ingresos') return [`$${Number(value).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`, 'Ingresos'];
    if (name === 'ingresos_previo') return [`$${Number(value).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`, 'Período previo'];
    return [value, 'Unidades'];
  };

  return (
    <>
      {vista === 'tabla' && <TablaTendencia data={dataCombinada} />}

      {vista === 'barras' && (
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={dataCombinada}>
            <defs>
              <linearGradient id="gradienteIngresos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"  stopColor="#C18276" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#4A1521" stopOpacity={0.85} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--morae-border-soft)" />
            <XAxis dataKey="fecha" tickFormatter={fmtFecha} tick={{ fontSize: 11 }} />
            <YAxis yAxisId="ingresos" tick={{ fontSize: 11 }} />
            <YAxis yAxisId="unidades" orientation="right" tick={{ fontSize: 11 }} />
            <Tooltip labelFormatter={fmtFecha} formatter={tooltipFormatter} />
            <Bar yAxisId="ingresos" dataKey="ingresos" fill="url(#gradienteIngresos)" radius={[3, 3, 0, 0]} animationDuration={600} />
            <Line yAxisId="ingresos" type="monotone" dataKey="ingresos_previo" stroke="var(--morae-text-muted)" strokeWidth={1.5} strokeDasharray="4 3" dot={false} connectNulls />
            <Line yAxisId="unidades" type="monotone" dataKey="unidades" stroke="var(--morae-vino)" strokeWidth={2} dot={false} animationDuration={800} />
          </ComposedChart>
        </ResponsiveContainer>
      )}

      {vista === 'linea' && (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={dataCombinada}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--morae-border-soft)" />
            <XAxis dataKey="fecha" tickFormatter={fmtFecha} tick={{ fontSize: 11 }} />
            <YAxis yAxisId="ingresos" tick={{ fontSize: 11 }} />
            <YAxis yAxisId="unidades" orientation="right" tick={{ fontSize: 11 }} />
            <Tooltip labelFormatter={fmtFecha} formatter={tooltipFormatter} />
            <Line yAxisId="ingresos" type="monotone" dataKey="ingresos" stroke="var(--morae-terracota)" strokeWidth={2.5} dot={{ r: 3 }} animationDuration={600} />
            <Line yAxisId="ingresos" type="monotone" dataKey="ingresos_previo" stroke="var(--morae-text-muted)" strokeWidth={1.5} strokeDasharray="4 3" dot={false} connectNulls />
            <Line yAxisId="unidades" type="monotone" dataKey="unidades" stroke="var(--morae-vino)" strokeWidth={2} dot={false} animationDuration={800} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </>
  );
}
/* [END OF MODIFICATION]: GraficoTendencia.jsx — agrega prop `vista`, 3 variantes (barras/línea/tabla) sobre el mismo dataset combinado */