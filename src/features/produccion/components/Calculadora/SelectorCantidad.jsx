/* [FILE]: src/features/produccion/components/Calculadora/SelectorCantidad.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Fix alineación slider + límite por stock real
*/
import { useMemo } from 'react';

export default function SelectorCantidad({ unidades, porcionesBase, onChange, stockInfo = [] }) {
  const factor = porcionesBase > 0 ? Math.max(1, Math.round(unidades / porcionesBase)) : 1;

  // [HEURÍSTICA] — asume que stockInfo trae cantidad_requerida y stock_disponible
  // por ingrediente, igual que en SimularModal.jsx del recetario.
  const factorMaximo = useMemo(() => {
  if (!stockInfo || stockInfo.length === 0) return 10;
  const factores = stockInfo
    .filter(i => i.cantidad_requerida > 0 && factor > 0)
    .map(i => {
      const cantidadPorUnidadBase = i.cantidad_requerida / factor;
      return cantidadPorUnidadBase > 0 ? Math.floor(i.cantidad_disponible / cantidadPorUnidadBase) : 10;
    });
  return factores.length > 0 ? Math.max(1, Math.min(...factores, 10)) : 10;
}, [stockInfo, factor]);

  const aplicarFactor = (nuevoFactor) => {
    const f = Math.min(factorMaximo, Math.max(1, nuevoFactor));
    onChange(f * porcionesBase);
  };

  return (
    <div className="card-morae p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>Escala de producción</h2>
        <span className="data-label-morae">{factor}× receta base</span>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => aplicarFactor(factor - 1)}
          disabled={factor <= 1}
          className="w-10 h-10 rounded-md flex items-center justify-center text-lg font-bold transition-all disabled:opacity-30 shrink-0"
          style={{ backgroundColor: 'var(--morae-ivory)', color: 'var(--morae-espresso)', border: '1px solid var(--morae-border)' }}
        >−</button>

        <span className="font-serif text-3xl w-12 text-center shrink-0" style={{ color: 'var(--morae-espresso)' }}>
          {factor}
        </span>

        <button
          type="button"
          onClick={() => aplicarFactor(factor + 1)}
          disabled={factor >= factorMaximo}
          className="w-10 h-10 rounded-md flex items-center justify-center text-lg font-bold transition-all disabled:opacity-30 shrink-0"
          style={{ backgroundColor: 'var(--morae-terracota)', color: 'white' }}
        >+</button>

        {/* Slider y labels comparten exactamente el mismo ancho */}
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <input
            type="range" min={1} max={factorMaximo} step={1}
            value={factor}
            onChange={e => aplicarFactor(Number(e.target.value))}
            className="w-full cursor-pointer"
            style={{ accentColor: 'var(--morae-terracota)' }}
          />
          <div className="flex justify-between text-xs" style={{ color: 'var(--morae-text-muted)' }}>
            <span>1×</span>
            <span>{Math.round(factorMaximo / 2)}×</span>
            <span>{factorMaximo}×</span>
          </div>
        </div>

        <div className="text-right shrink-0">
          <p className="data-label-morae">Rendimiento</p>
          <p className="font-serif text-2xl" style={{ color: 'var(--morae-espresso)' }}>{unidades} u.</p>
        </div>
      </div>

      {factorMaximo < 10 && (
        <p className="text-xs mt-3 flex items-center gap-1.5" style={{ color: 'var(--morae-terracota)' }}>
          <span>⚠</span>
          El stock disponible limita la producción a <strong>{factorMaximo}×</strong> la receta base
        </p>
      )}
    </div>
  );
}
/* [END OF MODIFICATION]: SelectorCantidad v3.1 — labels alineados al slider real, tope por stock */