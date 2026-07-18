/* [FILE]: src/features/recetario/components/EtapaIngredientes.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de WizardDrawer.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Etapa 2 del wizard (solo modo creación). Buscador
 *    con dropdown de insumos + lista de ingredientes agregados con
 *    validación visual de stock. busquedaIng/buscadorFocused/
 *    insumosFiltrados se movieron aquí desde el padre — solo esta
 *    etapa los consumía.
 * ------------------------------------------------------------
 */
import { useState, useMemo } from 'react';

export function EtapaIngredientes({
  form, insumos,
  onAgregarIng, onActualizarIng, onEliminarIng,
  onAbrirCreacionInsumo,
}) {
  const [busquedaIng, setBusquedaIng]         = useState('');
  const [buscadorFocused, setBuscadorFocused] = useState(false);

  const insumosFiltrados = useMemo(() => {
    const base = busquedaIng.trim()
      ? insumos.filter(i => i.nombre.toLowerCase().includes(busquedaIng.toLowerCase()))
      : insumos.slice(0, 8);
    return base.slice(0, 8);
  }, [insumos, busquedaIng]);

  return (
    <div className="space-y-4">
      <p className="text-xs font-medium" style={{ color: 'var(--morae-terracota)' }}>
        Ingredientes para producir <strong>{form.cantidadBase} unidades</strong>
      </p>

      <div className="relative">
        <input
          type="text" value={busquedaIng}
          onChange={e => setBusquedaIng(e.target.value)}
          onFocus={() => setBuscadorFocused(true)}
          onBlur={() => setTimeout(() => setBuscadorFocused(false), 150)}
          placeholder="Buscar y agregar ingrediente..."
          className="input-morae-box"
        />
        {(busquedaIng || buscadorFocused) && (
          <div
            className="absolute left-0 right-0 top-full mt-1 rounded-md shadow-lg z-10 max-h-48 overflow-y-auto"
            style={{ backgroundColor: 'var(--morae-ivory)', border: '1px solid var(--morae-border)' }}
          >
            {insumosFiltrados.filter(ins => !form.ingredientes.find(i => i.insumo_id === ins.id)).length === 0 ? (
              <div className="p-3 text-center">
                <p className="text-xs mb-2" style={{ color: 'var(--morae-text-muted)' }}>
                  Sin resultados{busquedaIng ? ` para "${busquedaIng}"` : ''}
                </p>
                <button
                  type="button"
                  onMouseDown={() => onAbrirCreacionInsumo()}
                  className="text-xs font-medium px-3 py-1.5 rounded transition-colors"
                  style={{ backgroundColor: 'var(--morae-terracota)', color: 'white' }}
                >
                  + Crear insumo nuevo
                </button>
              </div>
            ) : (
              insumosFiltrados
                .filter(ins => !form.ingredientes.find(i => i.insumo_id === ins.id))
                .map(ins => (
                  <button
                    key={ins.id} type="button"
                    onMouseDown={() => { onAgregarIng(ins); setBusquedaIng(''); }}
                    className="w-full flex items-center gap-2 px-3 py-2 transition-colors text-left"
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--morae-champagne)'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <span className="text-base">{ins.icono}</span>
                    <div>
                      <p className="text-xs font-medium" style={{ color: 'var(--morae-espresso)' }}>{ins.nombre}</p>
                      <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>Stock: {ins.cantidad_comprada} {ins.unidad_medida}</p>
                    </div>
                  </button>
                ))
            )}
          </div>
        )}
      </div>

      {form.ingredientes.length === 0 ? (
        <div
          className="text-center py-8 rounded-md"
          style={{ border: '1px dashed var(--morae-border)' }}
        >
          <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>Busca y agrega ingredientes arriba</p>
        </div>
      ) : (
        <div className="space-y-2">
          {form.ingredientes.map(ing => {
            const excede = parseFloat(ing.cantidad_requerida) > ing.stock_disponible;
            return (
              <div
                key={ing.insumo_id}
                className="flex items-center gap-3 p-3 rounded-md transition-colors"
                style={{
                  backgroundColor: excede ? 'var(--morae-error-bg)' : 'var(--morae-champagne)',
                  border: `1px solid ${excede ? 'var(--morae-error-border)' : 'var(--morae-border-soft)'}`,
                }}
              >
                <span className="text-lg shrink-0">{ing.icono}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate" style={{ color: 'var(--morae-espresso)' }}>{ing.nombre}</p>
                  <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>Stock: {ing.stock_disponible} {ing.unidad_medida}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number" min="0.001" step="any"
                    value={ing.cantidad_requerida}
                    onChange={e => onActualizarIng(ing.insumo_id, e.target.value)}
                    onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                    placeholder="0"
                    className="w-20 text-xs text-center rounded px-2 py-1.5 focus:outline-none"
                    style={{
                      backgroundColor: 'var(--morae-ivory)',
                      border: `1px solid ${excede ? '#FCA5A5' : 'var(--morae-border)'}`,
                      color: 'var(--morae-espresso)',
                    }}
                  />
                  <span className="text-xs w-6" style={{ color: 'var(--morae-text-muted)' }}>{ing.unidad_medida}</span>
                </div>
                <button
                  type="button" onClick={() => onEliminarIng(ing.insumo_id)}
                  className="p-1 transition-colors"
                  style={{ color: 'var(--morae-text-muted)' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#E11D48'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--morae-text-muted)'}
                >×</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
/* [END OF MODIFICATION]: EtapaIngredientes.jsx — extraído sin cambios
   de comportamiento. */