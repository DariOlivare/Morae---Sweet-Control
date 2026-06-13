/* [FILE]: src/features/recetario/components/SimularModal.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module recetario/components/SimularModal
 * @description Modal Ver y Simular escala de una receta.
 * Tab "Ver": ingredientes base + preparación.
 * Tab "Simular": proyección de escala + slider de margen de ganancia.
 */
import { useState } from 'react';
import { PRESENTACIONES } from '../constants';

export function SimularModal({
  receta,
  cantidadSim,
  resultadoSim,
  simLoading,
  ingredientesBase = [],
  onCantidadChange,
  onSimular,
  onClose,
}) {
  const [tabActiva, setTabActiva]         = useState('ver');
  const [margenGanancia, setMargenGanancia] = useState(30);

  if (!receta) return null;

  const presentacion = PRESENTACIONES.find(p => p.value === receta.tipo_presentacion);

  // ── Cálculos de margen ────────────────────────────────────────
  const costoUnitarioBase = parseFloat(receta.costo_por_unidad || 0);
  const precioVentaUnitario = margenGanancia < 100
    ? costoUnitarioBase / (1 - margenGanancia / 100)
    : 0;
  const gananciaPorUnidad   = precioVentaUnitario - costoUnitarioBase;

  const costoProyectado     = resultadoSim
    ? parseFloat(resultadoSim.costo_total_proyectado || 0)
    : 0;
  const cantidadNum         = parseFloat(cantidadSim) || 0;
  const precioVentaTotal    = precioVentaUnitario * cantidadNum;
  const gananciaTotalProyec = gananciaPorUnidad   * cantidadNum;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A1521]/40 backdrop-blur-md">
      <div className="bg-white rounded-2xl border border-[#C18276]/20 w-full max-w-lg shadow-xl overflow-hidden">

        {/* Cabecera */}
        <div className="p-5 border-b border-[#C18276]/10 bg-[#F9F6F0]/40 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">{receta.icono}</span>
              <h3 className="font-serif font-bold text-base text-[#4A1521]">{receta.nombre}</h3>
            </div>
            <p className="text-[11px] text-[#C18276] mt-0.5">
              Base: {receta.cantidad_base} u. · {receta.categoria}
              {presentacion && ` · ${presentacion.svg} ${presentacion.label}`}
            </p>
          </div>
          <button type="button" onClick={onClose}
            className="text-xl font-bold text-[#C18276] hover:text-[#4A1521] transition-colors">
            ×
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#C18276]/10">
          {[
            { id: 'ver',     label: '📋 Ver receta' },
            { id: 'simular', label: '⚖️ Simular escala' },
          ].map(tab => (
            <button key={tab.id} type="button"
              onClick={() => setTabActiva(tab.id)}
              className={`flex-1 py-3 text-xs font-semibold transition-all border-b-2 ${
                tabActiva === tab.id
                  ? 'border-[#4A1521] text-[#4A1521]'
                  : 'border-transparent text-[#C18276] hover:text-[#4A1521]'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Cuerpo */}
        <div className="p-5 max-h-[65vh] overflow-y-auto no-scrollbar space-y-4">

          {/* ── TAB VER ── */}
          {tabActiva === 'ver' && (
            <>
              {/* Datos financieros base */}
              <div className="grid grid-cols-2 gap-3 bg-[#F9F6F0]/60 p-3 rounded-xl border border-[#C18276]/10">
                <div>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]/70">Costo base total</p>
                  <p className="text-sm font-bold text-[#4A1521] mt-0.5">
                    ${parseFloat(receta.costo_total_base || 0).toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]/70">Costo por unidad</p>
                  <p className="text-sm font-bold text-[#4A1521] mt-0.5">
                    ${costoUnitarioBase.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>

              {/* Ingredientes */}
              {ingredientesBase.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#C18276] mb-2">
                    Ingredientes para {receta.cantidad_base} unidades
                  </p>
                  <div className="space-y-2">
                    {ingredientesBase.map(ing => (
                      <div key={ing.insumo_id}
                        className="flex items-center justify-between p-2.5 rounded-xl border
                          bg-[#F9F6F0]/60 border-[#C18276]/10 text-xs">
                        <span className="flex items-center gap-2">
                          <span className="text-base">{ing.icono}</span>
                          <span className="font-medium text-[#4A1521]">{ing.nombre}</span>
                        </span>
                        <span className="font-semibold text-[#C18276]">
                          {parseFloat(ing.cantidad_requerida).toLocaleString('es-CO')} {ing.unidad_medida}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Preparación */}
              {receta.preparacion && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#C18276] mb-2">
                    Preparación
                  </p>
                  <div className="bg-[#F9F6F0]/60 border border-[#C18276]/10 rounded-xl p-3">
                    <p className="text-xs text-[#4A1521]/80 leading-relaxed whitespace-pre-line">
                      {receta.preparacion}
                    </p>
                  </div>
                </div>
              )}

              {!receta.preparacion && ingredientesBase.length === 0 && (
                <p className="text-center py-6 text-xs text-[#C18276] italic">
                  Esta receta aún no tiene ingredientes ni preparación registrados.
                </p>
              )}
            </>
          )}

          {/* ── TAB SIMULAR ── */}
          {tabActiva === 'simular' && (
            <>
              {/* Input cantidad */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-2">
                  Simular para cuántas unidades
                </label>
                <div className="flex gap-2">
                  <input type="number"
                    min={receta.cantidad_base} step={receta.cantidad_base}
                    value={cantidadSim}
                    onChange={e => onCantidadChange(e.target.value)}
                    onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                    className="flex-1 bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl px-3 py-2 text-sm text-[#4A1521] focus:outline-none focus:border-[#4A1521]"
                  />
                  <button type="button" disabled={simLoading} onClick={onSimular}
                    className="px-4 py-2 bg-[#4A1521] text-white text-xs font-medium rounded-xl hover:bg-[#5c1f2e] transition-all disabled:opacity-60">
                    {simLoading ? '...' : 'Calcular'}
                  </button>
                </div>
                <p className="text-[10px] text-[#C18276]/50 mt-1">
                  Mínimo: {receta.cantidad_base} unidades (cantidad base)
                </p>
              </div>

              {/* Slider margen de ganancia — siempre visible */}
              <div className="p-4 bg-[#F9F6F0]/60 rounded-xl border border-[#C18276]/10 space-y-3">
                <div className="flex justify-between items-center">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#C18276]">
                    Margen de ganancia
                  </p>
                  <span className="text-sm font-bold text-[#4A1521]">{margenGanancia}%</span>
                </div>
                <input type="range" min="0" max="90" step="5"
                  value={margenGanancia}
                  onChange={e => setMargenGanancia(Number(e.target.value))}
                  className="w-full accent-[#4A1521] cursor-pointer"
                />
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="bg-white rounded-lg p-2.5 border border-[#C18276]/10">
                    <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]/70">Precio venta / u.</p>
                    <p className="text-sm font-bold text-[#4A1521] mt-0.5">
                      ${precioVentaUnitario.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-[#C18276]/10">
                    <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]/70">Ganancia / u.</p>
                    <p className="text-sm font-bold text-emerald-600 mt-0.5">
                      ${gananciaPorUnidad.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Resultado de simulación */}
              {resultadoSim && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-[#4A1521]/5 rounded-xl border border-[#4A1521]/10">
                    <div>
                      <p className="text-[10px] uppercase font-bold tracking-wider text-[#C18276]">Costo proyectado</p>
                      <p className="text-lg font-bold font-serif text-[#4A1521]">
                        ${costoProyectado.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase font-bold tracking-wider text-[#C18276]">Factor escala</p>
                      <p className="text-base font-bold text-[#4A1521]">
                        ×{parseFloat(resultadoSim.factor_escala).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Proyección con margen aplicado */}
                  {cantidadNum > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                        <p className="text-[9px] uppercase font-bold tracking-wider text-emerald-600/70">Venta total proyectada</p>
                        <p className="text-sm font-bold text-emerald-700 mt-0.5">
                          ${precioVentaTotal.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                        <p className="text-[9px] uppercase font-bold tracking-wider text-emerald-600/70">Ganancia total</p>
                        <p className="text-sm font-bold text-emerald-700 mt-0.5">
                          ${gananciaTotalProyec.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Ingredientes escalados */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#C18276]">
                      Ingredientes para {cantidadSim} unidades
                    </p>
                    {(resultadoSim.ingredientes || []).map(ing => (
                      <div key={ing.insumo_id}
                        className={`flex items-center justify-between p-2.5 rounded-lg border text-xs ${
                          ing.stock_suficiente
                            ? 'bg-[#F9F6F0]/60 border-[#C18276]/10'
                            : 'bg-rose-50 border-rose-200'
                        }`}>
                        <span className="flex items-center gap-1.5">
                          <span>{ing.icono}</span>
                          <span className="font-medium text-[#4A1521]">{ing.nombre}</span>
                        </span>
                        <div className="text-right">
                          <p className={`font-bold ${ing.stock_suficiente ? 'text-[#4A1521]' : 'text-rose-600'}`}>
                            {parseFloat(ing.cantidad_escalada).toLocaleString('es-CO')} {ing.unidad_medida}
                          </p>
                          {!ing.stock_suficiente && (
                            <p className="text-[9px] text-rose-500">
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
        <div className="p-4 border-t border-[#C18276]/10 bg-[#F9F6F0]/20 flex justify-end">
          <button type="button" onClick={onClose}
            className="px-4 py-1.5 bg-[#4A1521] text-[#F9F6F0] rounded-xl text-xs font-medium hover:bg-[#5c1f2e] transition-all">
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: SimularModal con tabs Ver/Simular, ingredientes
   base, preparación completa y slider de margen de ganancia con
   proyección de venta total y ganancia total. */