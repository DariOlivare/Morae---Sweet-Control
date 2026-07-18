/* [FILE]: src/features/produccion/components/Calculadora/PanelPrecioVenta.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { MODO_PRECIO } from '../../constants';

const MARGENES_SUGERIDOS = [30, 50, 75, 100];

export default function PanelPrecioVenta({
  modo, margen, precioExacto,
  costoUnitario, precioCalculado,
  onChange, onModoChange,
}) {
  const sugerencias = MARGENES_SUGERIDOS.map(pct => ({
    pct,
    precio: costoUnitario > 0 ? (costoUnitario * (1 + pct / 100)).toFixed(0) : 0,
  }));

  return (
    <div className="card-morae p-5">
      <h2 className="font-serif text-lg mb-4" style={{ color: 'var(--morae-espresso)' }}>
        Precio de venta
      </h2>

      {/* Toggle de modo */}
      <div
        className="flex gap-1 p-1 rounded-md mb-5"
        style={{ backgroundColor: 'var(--morae-ivory)', border: '1px solid var(--morae-border-soft)' }}
      >
        {[
          { id: MODO_PRECIO.PORCENTAJE, label: '% Ganancia' },
          { id: MODO_PRECIO.EXACTO,     label: 'Precio exacto' },
        ].map(op => (
          <button
            key={op.id}
            type="button"
            onClick={() => onModoChange(op.id)}
            className="flex-1 py-2 rounded text-sm font-medium transition-all duration-200"
            style={modo === op.id
              ? { backgroundColor: 'var(--morae-terracota)', color: 'white' }
              : { color: 'var(--morae-text-muted)' }
            }
          >
            {op.label}
          </button>
        ))}
      </div>

      {/* ── Modo porcentaje ── */}
      {modo === MODO_PRECIO.PORCENTAJE && (
        <div>
          <div className="flex justify-between items-baseline mb-2">
            <span className="data-label-morae">Margen de ganancia</span>
            <span className="font-serif text-2xl" style={{ color: 'var(--morae-espresso)' }}>{margen}%</span>
          </div>
          <input
            type="range" min={0} max={90} step={5}
            value={margen}
            onChange={e => onChange('margenPorcentaje', Number(e.target.value))}
            className="w-full cursor-pointer"
            style={{ accentColor: 'var(--morae-terracota)' }}
          />
          <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--morae-text-muted)' }}>
            <span>0%</span><span>90%</span>
          </div>
          <div className="flex gap-2 mt-3">
            {MARGENES_SUGERIDOS.map(pct => (
              <button
                key={pct}
                type="button"
                onClick={() => onChange('margenPorcentaje', pct)}
                className="flex-1 py-1.5 rounded text-xs font-medium transition-all"
                style={margen === pct
                  ? { backgroundColor: 'var(--morae-terracota)', color: 'white', border: '1px solid var(--morae-terracota)' }
                  : { border: '1px solid var(--morae-border)', color: 'var(--morae-text-muted)' }
                }
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Modo precio exacto ── */}
      {modo === MODO_PRECIO.EXACTO && (
        <div>
          <label className="data-label-morae block mb-2">Precio de venta por unidad</label>
          <div className="relative">
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-sm"
              style={{ color: 'var(--morae-terracota)' }}
            >$</span>
            <input
              type="number" min={0} step={100}
              value={precioExacto}
              onChange={e => onChange('precioExacto', e.target.value)}
              onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
              placeholder="0"
              className="input-morae-box"
              style={{ paddingLeft: 28 }}
            />
          </div>
          {costoUnitario > 0 && (
            <div className="mt-3">
              <p className="text-xs mb-2" style={{ color: 'var(--morae-text-muted)' }}>Sugerencias según costo</p>
              <div className="flex gap-2 flex-wrap">
                {sugerencias.map(s => (
                  <button
                    key={s.pct}
                    type="button"
                    onClick={() => onChange('precioExacto', s.precio)}
                    className="px-3 py-1 rounded text-xs transition-all"
                    style={Number(precioExacto) === Number(s.precio)
                      ? { backgroundColor: 'var(--morae-terracota)', color: 'white', border: '1px solid var(--morae-terracota)' }
                      : { border: '1px solid var(--morae-border)', color: 'var(--morae-text-muted)' }
                    }
                  >
                    +{s.pct}% · ${s.precio}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Precio resultante */}
      {precioCalculado > 0 && (
        <div
          className="mt-5 p-3 rounded-md flex justify-between items-center"
          style={{ backgroundColor: 'var(--morae-ivory)' }}
        >
          <span className="text-sm font-medium" style={{ color: 'var(--morae-espresso)' }}>Precio por unidad</span>
          <span className="font-playfair text-xl" style={{ color: 'var(--morae-espresso)' }}>
            ${precioCalculado.toLocaleString('es-CO')}
          </span>
        </div>
      )}
    </div>
  );
}
/* [END OF MODIFICATION]: PanelPrecioVenta v3 — toggle %/exacto, misma lógica */