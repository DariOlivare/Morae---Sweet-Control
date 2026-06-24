/* [FILE]: src/features/produccion/components/Calculadora/PanelModoGanancia.jsx
   [ROLE_STATE]: Frontend Architect
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — toggle modo, slider suave, sugerencias precio
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Panel de configuración de precio de venta.
 *    Dos modos: porcentaje (slider) y precio exacto (input).
 *    Las sugerencias de precio exacto se calculan al vuelo
 *    basadas en el costo unitario + márgenes típicos.
 * ------------------------------------------------------------
 */

import { MODO_PRECIO } from '../../constants';

const MARGENES_SUGERIDOS = [30, 50, 75, 100];

export default function PanelModoGanancia({
  modo, margen, precioExacto,
  costoUnitario, precioCalculado,
  onChange, onModoChange,
}) {
  const sugerencias = MARGENES_SUGERIDOS.map(pct => ({
    pct,
    precio: costoUnitario > 0
      ? (costoUnitario * (1 + pct / 100)).toFixed(0)
      : 0,
  }));

  return (
    <div className="rounded-2xl border p-5"
         style={{ borderColor: 'rgba(193,130,118,0.3)', background: '#fff' }}>

      <h2 className="font-semibold text-base mb-4" style={{ color: '#4A1521' }}>
        Precio de venta
      </h2>

      {/* Toggle de modo */}
      <div className="flex gap-1 p-1 rounded-xl mb-5"
           style={{ background: 'rgba(74,21,33,0.07)' }}>
        {[
          { id: MODO_PRECIO.PORCENTAJE, label: '% Ganancia' },
          { id: MODO_PRECIO.EXACTO,     label: 'Precio exacto' },
        ].map(op => (
          <button
            key={op.id}
            onClick={() => onModoChange(op.id)}
            className="flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200"
            style={modo === op.id
              ? { background: '#4A1521', color: '#FDFBF7' }
              : { color: '#4A1521' }
            }
          >
            {op.label}
          </button>
        ))}
      </div>

      {/* ── Modo porcentaje ───────────────────────────────── */}
      {modo === MODO_PRECIO.PORCENTAJE && (
        <div>
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-sm" style={{ color: '#6B7280' }}>Margen de ganancia</span>
            <span className="text-2xl font-bold" style={{ color: '#4A1521' }}>{margen}%</span>
          </div>
          <input
            type="range"
            min={0} max={90} step={5}
            value={margen}
            onChange={e => onChange('margenPorcentaje', Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{ accentColor: '#4A1521' }}
          />
          <div className="flex justify-between text-xs mt-1" style={{ color: '#9CA3AF' }}>
            <span>0%</span><span>90%</span>
          </div>
          {/* Atajos rápidos */}
          <div className="flex gap-2 mt-3">
            {MARGENES_SUGERIDOS.map(pct => (
              <button
                key={pct}
                onClick={() => onChange('margenPorcentaje', pct)}
                className="flex-1 py-1.5 rounded-lg text-xs font-medium border transition-all"
                style={{
                  borderColor: 'rgba(193,130,118,0.4)',
                  background: margen === pct ? '#4A1521' : 'transparent',
                  color: margen === pct ? '#FDFBF7' : '#4A1521',
                }}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Modo precio exacto ────────────────────────────── */}
      {modo === MODO_PRECIO.EXACTO && (
        <div>
          <label className="text-sm block mb-2" style={{ color: '#6B7280' }}>
            Precio de venta por unidad
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-sm"
                  style={{ color: '#C18276' }}>$</span>
            <input
              type="number"
              min={0}
              step={100}
              value={precioExacto}
              onChange={e => onChange('precioExacto', e.target.value)}
              onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
              placeholder="0"
              className="w-full pl-7 pr-4 py-2.5 rounded-xl border text-sm outline-none"
              style={{
                borderColor: 'rgba(193,130,118,0.4)',
                background: '#FDFBF7',
                color: '#4A1521',
              }}
            />
          </div>
          {/* Sugerencias basadas en márgenes típicos */}
          {costoUnitario > 0 && (
            <div className="mt-3">
              <p className="text-xs mb-2" style={{ color: '#9CA3AF' }}>Sugerencias según costo</p>
              <div className="flex gap-2 flex-wrap">
                {sugerencias.map(s => (
                  <button
                    key={s.pct}
                    onClick={() => onChange('precioExacto', s.precio)}
                    className="px-3 py-1 rounded-lg text-xs border transition-all"
                    style={{
                      borderColor: 'rgba(193,130,118,0.4)',
                      background: Number(precioExacto) === Number(s.precio) ? '#4A1521' : 'transparent',
                      color: Number(precioExacto) === Number(s.precio) ? '#FDFBF7' : '#4A1521',
                    }}
                  >
                    +{s.pct}% · ${s.precio}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Precio resultante siempre visible */}
      {precioCalculado > 0 && (
        <div className="mt-5 p-3 rounded-xl flex justify-between items-center"
             style={{ background: 'rgba(74,21,33,0.06)' }}>
          <span className="text-sm font-medium" style={{ color: '#4A1521' }}>
            Precio por unidad
          </span>
          <span className="text-xl font-bold" style={{ color: '#4A1521' }}>
            ${precioCalculado.toLocaleString('es-CO')}
          </span>
        </div>
      )}
    </div>
  );
}

/* [END OF MODIFICATION]: PanelModoGanancia — toggle porcentaje/exacto,
   slider con atajos, sugerencias de precio según costo unitario. */