/* [FILE]: src/features/almacen/components/BloqueCantidadCosto.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoDrawer.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * @module almacen/components/BloqueCantidadCosto
 * @description Bloque financiero del insumo: cantidad comprada + costo
 * total (bloqueados en edición, regla de negocio preexistente) y la
 * barra de completitud del registro (solo visible en creación).
 * Agrupados porque ambos dependen del mismo estado "¿cuánto y cuánto
 * cuesta?", a diferencia de CamposBaseInsumo (qué es el insumo).
 *
 * @param {object}   props
 * @param {object}   props.form
 * @param {Function} props.onInputChange
 * @param {boolean}  props.modoEdicion
 * @param {number}   props.completitud  - 0-100, calculado en el padre
 */
export function BloqueCantidadCosto({ form, onInputChange, modoEdicion, completitud }) {
  return (
    <>
      {/* Cantidad + Costo (solo en creación) */}
      <div
        className="grid grid-cols-2 gap-4 p-4 rounded-md"
        style={{
          backgroundColor: 'var(--morae-ivory)',
          border:          '1px solid var(--morae-border-soft)',
        }}
      >
        <div>
          <label className="eyebrow-morae block mb-2" htmlFor="drawer-cantidad">
            Cantidad {form.unidad_medida ? `(${form.unidad_medida})` : ''}
          </label>
          <input
            id="drawer-cantidad"
            type="number"
            name="cantidad_comprada"
            step="any"
            min="0.001"
            max="999999"
            required
            disabled={modoEdicion}
            value={form.cantidad_comprada}
            onChange={onInputChange}
            onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
            placeholder="Ej. 1000"
            className="input-morae-box"
          />
        </div>
        <div>
          <label className="eyebrow-morae block mb-2" htmlFor="drawer-costo">
            Costo total ($)
          </label>
          <input
            id="drawer-costo"
            type="number"
            name="costo_total"
            step="any"
            min="1"
            max="99999999"
            required
            disabled={modoEdicion}
            value={form.costo_total}
            onChange={onInputChange}
            onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
            placeholder="Ej. 15000"
            className="input-morae-box"
          />
        </div>
        {modoEdicion && (
          <p
            className="col-span-2 text-xs"
            style={{ color: 'var(--morae-text-muted)' }}
          >
            Cantidad y costo no son editables. Para actualizar stock usa una nueva entrada.
          </p>
        )}
      </div>

      {/* Barra de completitud */}
      {!modoEdicion && (
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="data-label-morae">Completitud del registro</span>
            <span className="text-xs font-semibold" style={{ color: 'var(--morae-espresso)' }}>
              {completitud}%
            </span>
          </div>
          <div
            className="w-full rounded-full overflow-hidden"
            style={{ height: 3, backgroundColor: 'var(--morae-border-soft)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width:           `${completitud}%`,
                backgroundColor: completitud === 100
                  ? 'var(--morae-vino)'
                  : 'var(--morae-terracota)',
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
/* [END OF MODIFICATION]: BloqueCantidadCosto.jsx — extraído sin cambios de lógica */
