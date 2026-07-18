/* [FILE]: src/features/analisis/components/TablaTendencia.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nueva vista tabular, mismo patrón visual que TablaHistorialLotes.jsx
*/
export function TablaTendencia({ data = [] }) {
  const fmt = (n) => `$${Number(n ?? 0).toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  const fmtFecha = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });

  return (
    <div className="rounded-md overflow-hidden" style={{ border: '1px solid var(--morae-border-soft)', maxHeight: 280, overflowY: 'auto' }}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ backgroundColor: 'var(--morae-ivory)' }}>
            {['Fecha', 'Ingresos', 'Período previo', 'Unidades'].map(h => (
              <th key={h} className="text-left px-3 py-2 data-label-morae">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((fila, i) => (
            <tr key={fila.fecha} style={{ backgroundColor: i % 2 === 0 ? 'transparent' : 'var(--morae-ivory)' }}>
              <td className="px-3 py-2" style={{ color: 'var(--morae-espresso)' }}>{fmtFecha(fila.fecha)}</td>
              <td className="px-3 py-2 font-medium" style={{ color: 'var(--morae-espresso)' }}>{fmt(fila.ingresos)}</td>
              <td className="px-3 py-2" style={{ color: 'var(--morae-text-muted)' }}>
                {fila.ingresos_previo !== null ? fmt(fila.ingresos_previo) : '—'}
              </td>
              <td className="px-3 py-2" style={{ color: 'var(--morae-text-muted)' }}>{fila.unidades}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
/* [END OF MODIFICATION]: TablaTendencia.jsx — nuevo componente, vista tabular del mismo dataset del gráfico */