/* [FILE]: src/features/recetario/components/TabVerReceta.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de SimularModal.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module recetario/components/TabVerReceta
 * @description Contenido de la tab "Ver receta" de SimularModal —
 * costo base, ingredientes para la cantidad base, y preparación.
 * Puramente presentacional.
 *
 * @param {object} props
 * @param {object} props.receta
 * @param {number} props.costoUnitarioBase
 * @param {Array}  [props.ingredientesBase]
 */
export function TabVerReceta({ receta, costoUnitarioBase, ingredientesBase = [] }) {
  return (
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
            {ingredientesBase.map((ing, i) => (
              <div
                key={ing.insumo_id ?? `eliminado-${i}`}
                className="flex items-center justify-between px-3 py-2 rounded-md text-xs"
                style={{
                  backgroundColor: ing.insumoEliminado ? 'var(--morae-error-bg)' : 'var(--morae-champagne)',
                  border: ing.insumoEliminado ? '1px solid var(--morae-error-border)' : 'none',
                }}
              >
                <span className="flex items-center gap-2">
                  <span>{ing.icono}</span>
                  <span style={{ color: ing.insumoEliminado ? 'var(--morae-error-text)' : 'var(--morae-espresso)' }}>
                    {ing.insumoEliminado ? '⚠ Insumo eliminado' : ing.nombre}
                  </span>
                </span>
                {!ing.insumoEliminado && (
                  <span style={{ color: 'var(--morae-terracota)' }} className="font-semibold">
                    {parseFloat(ing.cantidad_requerida).toLocaleString('es-CO')} {ing.unidad_medida}
                  </span>
                )}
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
  );
}
/* [END OF MODIFICATION]: TabVerReceta.jsx — extraído sin cambios de
   comportamiento. presentacion recibido ya resuelto (el .find() se
   queda en el orquestador, junto al resto de los cálculos). */