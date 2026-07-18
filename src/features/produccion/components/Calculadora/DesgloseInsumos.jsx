/* [FILE]: src/features/produccion/components/Calculadora/DesgloseInsumos.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Componente nuevo, tabla de ingredientes
*/
export default function DesgloseInsumos({ costoInfo = [], cargando }) {
  const fmt = (n) => `$${Number(n).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;
  const subtotal = costoInfo.reduce((acc, i) => acc + (i.costo_parcial ?? 0), 0);

  if (cargando) return (
    <div className="card-morae p-5 animate-pulse">
      <div className="h-4 rounded w-40 mb-4" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-8 rounded mb-2" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
      ))}
    </div>
  );

  if (costoInfo.length === 0) return null;

  return (
    <div className="card-morae p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>Desglose de insumos</h2>
        <span className="data-label-morae">{costoInfo.length} ingredientes</span>
      </div>

      <div style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
        <div
          className="grid grid-cols-[1fr_auto_auto] gap-4 py-2"
          style={{ borderBottom: '1px solid var(--morae-border-soft)' }}
        >
          <span className="data-label-morae">Ingrediente</span>
          <span className="data-label-morae text-right">Cantidad</span>
          <span className="data-label-morae text-right">Costo</span>
        </div>

        {costoInfo.map(ing => (
          <div
            key={ing.insumo_id}
            className="grid grid-cols-[1fr_auto_auto] gap-4 py-2.5"
            style={{ borderBottom: '1px solid var(--morae-border-soft)' }}
          >
            <span className="text-sm" style={{ color: 'var(--morae-espresso)' }}>{ing.nombre_insumo}</span>
            <span className="text-sm text-right" style={{ color: 'var(--morae-text-muted)' }}>
              {Number(ing.cantidad_requerida).toFixed(2)} {ing.unidad_medida}
            </span>
            <span className="text-sm font-medium text-right" style={{ color: 'var(--morae-espresso)' }}>
              {fmt(ing.costo_parcial)}
            </span>
          </div>
        ))}

        <div className="grid grid-cols-[1fr_auto_auto] gap-4 py-3">
          <span className="data-label-morae">Subtotal insumos</span>
          <span />
          <span className="font-playfair text-lg text-right" style={{ color: 'var(--morae-espresso)' }}>
            {fmt(subtotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: DesgloseInsumos — tabla de ingredientes con subtotal */