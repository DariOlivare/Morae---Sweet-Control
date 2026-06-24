/* [FILE]: src/features/produccion/components/Produccion/TablaHistorialLotes.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Modo compacto sin depender de scroll horizontal
*/
import { ESTADO_CONFIG } from '../../constants';

export default function TablaHistorialLotes({ lotes = [], cargando, compacto = false }) {
  const fmt    = (n) => `$${Number(n ?? 0).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;
  const fmtFec = (iso) => iso ? new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }) : '—';

  if (cargando) return <p className="text-center py-10 text-sm" style={{ color: 'var(--morae-text-muted)' }}>Cargando historial…</p>;
  if (lotes.length === 0) return <p className="text-center py-10 text-sm" style={{ color: 'var(--morae-text-muted)' }}>Sin lotes en el historial todavía.</p>;

  // En modo compacto quitamos "Cerró" (casi siempre "—" en lotes activos) e "Iniciado"
  const headers = compacto
    ? ['Lote', 'Receta', 'Producido', 'Vendido', 'Margen', 'Estado']
    : ['Lote', 'Receta', 'Producido', 'Vendido', 'Iniciado', 'Cerró', 'Margen', 'Estado'];

  return (
    <div className="card-morae" style={{ overflowX: compacto ? 'visible' : 'auto' }}>
      <table className="text-sm" style={{ minWidth: compacto ? 'auto' : 640, width: '100%' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--morae-border)' }}>
            {headers.map(h => (
              <th key={h} className="text-left px-4 py-3 data-label-morae">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lotes.map(lote => {
            const config  = ESTADO_CONFIG[lote.estado] ?? ESTADO_CONFIG.sin_ventas;
            const margen  = lote.costo_total > 0
              ? (((lote.precio_unitario * lote.unidades_producidas) - lote.costo_total) / lote.costo_total * 100).toFixed(0)
              : 0;
            return (
              <tr key={lote.id} style={{ borderBottom: '1px solid var(--morae-border-soft)' }}>
                <td className="px-4 py-3 font-medium" style={{ color: 'var(--morae-espresso)' }}>{lote.codigo_lote}</td>
                <td className="px-4 py-3" style={{ color: 'var(--morae-text-muted)' }}>{lote.recetas?.nombre}</td>
                <td className="px-4 py-3" style={{ color: 'var(--morae-espresso)' }}>{lote.unidades_producidas} u.</td>
                <td className="px-4 py-3" style={{ color: 'var(--morae-espresso)' }}>{lote.unidades_vendidas}/{lote.unidades_producidas}</td>
                {!compacto && (
                  <>
                    <td className="px-4 py-3" style={{ color: 'var(--morae-text-muted)' }}>{fmtFec(lote.fecha_produccion)}</td>
                    <td className="px-4 py-3" style={{ color: 'var(--morae-text-muted)' }}>{fmtFec(lote.updated_at)}</td>
                  </>
                )}
                <td className="px-4 py-3 font-medium" style={{ color: margen >= 0 ? 'var(--morae-success-text)' : 'var(--morae-error-text)' }}>{margen}%</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${config.bg} ${config.border} ${config.texto}`}>{config.label}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
/* [END OF MODIFICATION]: TablaHistorialLotes — prop "compacto" oculta columnas redundantes sin scroll */