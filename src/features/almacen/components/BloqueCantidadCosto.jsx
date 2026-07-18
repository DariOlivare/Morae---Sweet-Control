/* [FILE]: src/features/almacen/components/BloqueCantidadCosto.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: SecurityReview — campos siempre bloqueados en edición (FIFO activo)
*/

export function BloqueCantidadCosto({
  form,
  onInputChange,
  modoEdicion,
  completitud,
  puedeCorregirCosto = false,      
  onAbrirCorreccionCosto,          
}) {
  // Con FIFO activo, cantidad y costo son caché recalculado desde capas_compra_insumo.
  // Siempre bloqueados en edición — la seguridad real está en handleSubmit
  // (esos campos no viajan en el payload del UPDATE), no en este atributo disabled.
  // Para agregar stock real → botón "Nueva compra" en la tarjeta del insumo.
  const camposBloqueados = modoEdicion;

  return (
    <>
      {/* Cantidad + Costo */}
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
            disabled={camposBloqueados}
            value={form.cantidad_comprada || ''}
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
            disabled={camposBloqueados}
            value={form.costo_total || ''}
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
            Stock gestionado por capas FIFO. Para agregar nuevo stock usa el botón 🛒 en la tarjeta del insumo.
            {puedeCorregirCosto && (
              <>
                {' '}¿Un valor está mal desde el origen?{' '}
                <button
                  type="button"
                  onClick={() => onAbrirCorreccionCosto?.(form)}
                  className="underline font-medium"
                  style={{ color: 'var(--morae-terracota)' }}
                >
                  Corregir costo
                </button>
              </>
            )}
          </p>
        )}
      </div>

      {/* Barra de completitud — solo en creación */}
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
/* [END OF MODIFICATION]: BloqueCantidadCosto.jsx — link inline
   "Corregir costo" visible solo si puedeCorregirCosto=true (prop
   controlada por InsumoDrawer/Insumos.jsx según ROLES_CORRIGEN_COSTO). */