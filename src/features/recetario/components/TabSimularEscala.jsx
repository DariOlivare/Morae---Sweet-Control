/* [FILE]: src/features/recetario/components/TabSimularEscala.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de SimularModal.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module recetario/components/TabSimularEscala
 * @description Contenido de la tab "Simular escala" de SimularModal —
 * input de cantidad, slider de margen, y resultado proyectado (costo,
 * factor de escala, venta/ganancia total, ingredientes escalados con
 * validación visual de stock). Todos los cálculos financieros llegan
 * ya resueltos por props (calcularProyeccionVenta corre en el
 * orquestador) — este componente es puramente presentacional.
 *
 * @param {object}   props
 * @param {object}   props.receta
 * @param {string}   props.cantidadSim
 * @param {Function} props.onCantidadChange
 * @param {Function} props.onSimular
 * @param {boolean}  props.simLoading
 * @param {number}   props.margenGanancia
 * @param {Function} props.setMargenGanancia
 * @param {number}   props.precioVentaUnitario
 * @param {number}   props.gananciaPorUnidad
 * @param {object|null} props.resultadoSim
 * @param {number}   props.costoProyectado
 * @param {number}   props.cantidadNum
 * @param {number}   props.precioVentaTotal
 * @param {number}   props.gananciaTotalProyec
 */
export function TabSimularEscala({
  receta, cantidadSim, onCantidadChange, onSimular, simLoading,
  margenGanancia, setMargenGanancia,
  precioVentaUnitario, gananciaPorUnidad,
  resultadoSim, costoProyectado, cantidadNum,
  precioVentaTotal, gananciaTotalProyec,
}) {
  return (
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
  );
}
/* [END OF MODIFICATION]: TabSimularEscala.jsx — extraído sin cambios
   de comportamiento. Todos los cálculos llegan resueltos vía props
   (calcularProyeccionVenta corre en el orquestador). */