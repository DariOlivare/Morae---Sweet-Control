/* [FILE]: src/features/recetario/components/SimularModal.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { useState } from 'react';
import { X } from 'lucide-react';
import { PRESENTACIONES } from '../constants';

export function SimularModal({
  receta, cantidadSim, resultadoSim, simLoading,
  ingredientesBase = [],
  onCantidadChange, onSimular, onClose,
}) {
  const [tabActiva, setTabActiva] = useState('ver');
  const [margenGanancia, setMargenGanancia] = useState(30);

  if (!receta) return null;

  const presentacion = PRESENTACIONES.find(p => p.value === receta.tipo_presentacion);
  const costoUnitarioBase   = parseFloat(receta.costo_por_unidad || 0);
  const precioVentaUnitario = margenGanancia < 100 ? costoUnitarioBase / (1 - margenGanancia / 100) : 0;
  const gananciaPorUnidad   = precioVentaUnitario - costoUnitarioBase;
  const costoProyectado     = resultadoSim ? parseFloat(resultadoSim.costo_total_proyectado || 0) : 0;
  const cantidadNum         = parseFloat(cantidadSim) || 0;
  const precioVentaTotal    = precioVentaUnitario * cantidadNum;
  const gananciaTotalProyec = gananciaPorUnidad * cantidadNum;

  const TABS = [
    { id: 'ver',     label: 'Ver receta' },
    { id: 'simular', label: 'Simular escala' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.30)' }}
      onClick={onClose}
    >
      <div className="card-morae w-full max-w-lg morae-scale-up" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div
          className="flex justify-between items-center p-5 border-b"
          style={{ borderColor: 'var(--morae-border-soft)' }}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{receta.icono}</span>
            <div>
              <h3 className="font-serif text-xl leading-tight" style={{ color: 'var(--morae-espresso)' }}>
                {receta.nombre}
              </h3>
              <p className="data-label-morae mt-0.5">
                Base: {receta.cantidad_base} u. · {receta.categoria}
                {presentacion && ` · ${presentacion.label}`}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ color: 'var(--morae-text-muted)' }}>
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        {/* Tabs underline */}
        <div className="flex gap-6 px-5" style={{ borderBottom: '1px solid var(--morae-border)' }}>
          {TABS.map(tab => {
            const activa = tabActiva === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTabActiva(tab.id)}
                className="relative py-3 text-xs font-medium uppercase tracking-wider transition-colors"
                style={{ color: activa ? 'var(--morae-espresso)' : 'var(--morae-text-muted)' }}
              >
                {tab.label}
                <span
                  className="absolute left-0 right-0 transition-transform duration-300"
                  style={{
                    bottom: -1, height: 1,
                    backgroundColor: 'var(--morae-espresso)',
                    transform: activa ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'left',
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Cuerpo */}
        <div className="p-5 max-h-[60vh] overflow-y-auto no-scrollbar space-y-4">

          {tabActiva === 'ver' && (
            <>
              <div
                className="grid grid-cols-2 gap-4 p-4 rounded-md"
                style={{ backgroundColor: 'var(--morae-ivory)', border: '1px solid var(--morae-border-soft)' }}
              >
                <div>
                  <p className="data-label-morae">Costo base total</p>
                  <p className="font-serif text-lg mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
                    ${parseFloat(receta.costo_total_base || 0).toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <p className="data-label-morae">Costo por unidad</p>
                  <p className="font-serif text-lg mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
                    ${costoUnitarioBase.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>

              {ingredientesBase.length > 0 && (
                <div>
                  <p className="eyebrow-morae mb-2">Ingredientes para {receta.cantidad_base} unidades</p>
                  <div className="space-y-1.5">
                    {ingredientesBase.map(ing => (
                      <div
                        key={ing.insumo_id}
                        className="flex items-center justify-between px-3 py-2 rounded-md text-xs"
                        style={{ backgroundColor: 'var(--morae-champagne)' }}
                      >
                        <span className="flex items-center gap-2">
                          <span>{ing.icono}</span>
                          <span style={{ color: 'var(--morae-espresso)' }}>{ing.nombre}</span>
                        </span>
                        <span style={{ color: 'var(--morae-terracota)' }} className="font-semibold">
                          {parseFloat(ing.cantidad_requerida).toLocaleString('es-CO')} {ing.unidad_medida}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {receta.preparacion && (
                <div>
                  <p className="eyebrow-morae mb-2">Preparación</p>
                  <div
                    className="p-3 rounded-md"
                    style={{ backgroundColor: 'var(--morae-champagne)', border: '1px solid var(--morae-border-soft)' }}
                  >
                    <p
                      className="text-xs leading-relaxed whitespace-pre-line"
                      style={{ color: 'var(--morae-text-muted)' }}
                    >
                      {receta.preparacion}
                    </p>
                  </div>
                </div>
              )}

              {!receta.preparacion && ingredientesBase.length === 0 && (
                <p className="text-center py-6 text-xs italic" style={{ color: 'var(--morae-text-muted)' }}>
                  Esta receta aún no tiene ingredientes ni preparación registrados.
                </p>
              )}
            </>
          )}

          {tabActiva === 'simular' && (
            <>
              <div>
                <label className="eyebrow-morae block mb-2">Simular para cuántas unidades</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={receta.cantidad_base} step={receta.cantidad_base}
                    value={cantidadSim}
                    onChange={e => onCantidadChange(e.target.value)}
                    onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                    className="input-morae-box flex-1"
                  />
                  <button
                    type="button"
                    disabled={simLoading}
                    onClick={onSimular}
                    className="btn-morae"
                  >
                    {simLoading ? '...' : 'Calcular'}
                  </button>
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--morae-text-muted)' }}>
                  Mínimo: {receta.cantidad_base} unidades (cantidad base)
                </p>
              </div>

              <div
                className="p-4 rounded-md space-y-3"
                style={{ backgroundColor: 'var(--morae-ivory)', border: '1px solid var(--morae-border-soft)' }}
              >
                <div className="flex justify-between items-center">
                  <p className="eyebrow-morae">Margen de ganancia</p>
                  <span className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>{margenGanancia}%</span>
                </div>
                <input
                  type="range" min="0" max="90" step="5"
                  value={margenGanancia}
                  onChange={e => setMargenGanancia(Number(e.target.value))}
                  className="w-full cursor-pointer"
                  style={{ accentColor: 'var(--morae-terracota)' }}
                />
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="p-2.5 rounded-md" style={{ backgroundColor: 'var(--morae-champagne)' }}>
                    <p className="data-label-morae">Precio venta / u.</p>
                    <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
                      ${precioVentaUnitario.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-md" style={{ backgroundColor: 'var(--morae-champagne)' }}>
                    <p className="data-label-morae">Ganancia / u.</p>
                    <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--morae-success-text)' }}>
                      ${gananciaPorUnidad.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>

              {resultadoSim && (
                <div className="space-y-3">
                  <div
                    className="flex items-center justify-between p-3 rounded-md"
                    style={{ backgroundColor: 'rgba(193,112,96,0.06)', border: '1px solid var(--morae-border-soft)' }}
                  >
                    <div>
                      <p className="data-label-morae">Costo proyectado</p>
                      <p className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>
                        ${costoProyectado.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="data-label-morae">Factor escala</p>
                      <p className="text-base font-semibold" style={{ color: 'var(--morae-espresso)' }}>
                        ×{parseFloat(resultadoSim.factor_escala).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {cantidadNum > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-3 rounded-md" style={{ backgroundColor: 'var(--morae-success-bg)', border: '1px solid var(--morae-success-border)' }}>
                        <p className="data-label-morae" style={{ color: 'var(--morae-success-text)', opacity: 0.7 }}>Venta total</p>
                        <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--morae-success-text)' }}>
                          ${precioVentaTotal.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="p-3 rounded-md" style={{ backgroundColor: 'var(--morae-success-bg)', border: '1px solid var(--morae-success-border)' }}>
                        <p className="data-label-morae" style={{ color: 'var(--morae-success-text)', opacity: 0.7 }}>Ganancia total</p>
                        <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--morae-success-text)' }}>
                          ${gananciaTotalProyec.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="eyebrow-morae">Ingredientes para {cantidadSim} unidades</p>
                    {(resultadoSim.ingredientes || []).map(ing => (
                      <div
                        key={ing.insumo_id}
                        className="flex items-center justify-between p-2.5 rounded-md text-xs"
                        style={{
                          backgroundColor: ing.stock_suficiente ? 'var(--morae-champagne)' : 'var(--morae-error-bg)',
                          border: `1px solid ${ing.stock_suficiente ? 'var(--morae-border-soft)' : 'var(--morae-error-border)'}`,
                        }}
                      >
                        <span className="flex items-center gap-1.5">
                          <span>{ing.icono}</span>
                          <span style={{ color: 'var(--morae-espresso)' }}>{ing.nombre}</span>
                        </span>
                        <div className="text-right">
                          <p className="font-semibold" style={{ color: ing.stock_suficiente ? 'var(--morae-espresso)' : 'var(--morae-error-text)' }}>
                            {parseFloat(ing.cantidad_escalada).toLocaleString('es-CO')} {ing.unidad_medida}
                          </p>
                          {!ing.stock_suficiente && (
                            <p style={{ color: 'var(--morae-error-text)', fontSize: 10 }}>
                              Stock: {ing.stock_disponible} {ing.unidad_medida}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end p-4 border-t" style={{ borderColor: 'var(--morae-border-soft)' }}>
          <button type="button" onClick={onClose} className="btn-morae">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: SimularModal v3 — misma lógica, piel editorial */