/* [FILE]: src/features/recetario/components/EtapaConfirmacion.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de WizardDrawer.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Etapa 4 del wizard (solo modo creación) — preview
 *    final antes de guardar. costoEstimado se recalcula localmente vía
 *    useMemo (antes vivía en el padre) — es barato (reduce sobre un
 *    array corto de ingredientes) y solo esta etapa lo consume.
 * ------------------------------------------------------------
 */
import { useMemo } from 'react';
import { PRESENTACIONES } from '../constants';

export function EtapaConfirmacion({ form, insumos }) {
  const costoEstimado = useMemo(() =>
    form.ingredientes.reduce((acc, ing) => {
      const ins = insumos.find(i => i.id === ing.insumo_id);
      if (!ins || !ing.cantidad_requerida) return acc;
      return acc + parseFloat(ing.cantidad_requerida) * (ins.costo_total / (ins.cantidad_comprada || 1));
    }, 0), [form.ingredientes, insumos]);

  return (
    <div className="space-y-4">
      <p className="eyebrow-morae">Vista previa</p>
      <div className="card-morae p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm"
            style={{ backgroundColor: form.colorAcento + '22' }}
          >
            {form.icono}
          </div>
          <div>
            <h4 className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>{form.nombre || '—'}</h4>
            <div className="flex items-center gap-2 mt-1">
              <span className="badge-morae">{form.categoria}</span>
              <span className="data-label-morae">
                {PRESENTACIONES.find(p => p.value === form.tipoPresentacion)?.label}
              </span>
            </div>
          </div>
        </div>

        <div
          className="grid grid-cols-2 gap-3 p-3 rounded-md"
          style={{ backgroundColor: 'var(--morae-champagne)' }}
        >
          <div>
            <p className="data-label-morae">Cantidad base</p>
            <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>{form.cantidadBase} unidades</p>
          </div>
          <div>
            <p className="data-label-morae">Ingredientes</p>
            <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>{form.ingredientes.length}</p>
          </div>
          <div className="col-span-2 pt-2" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
            <p className="data-label-morae">Costo base estimado</p>
            <p className="font-serif text-lg mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
              ${costoEstimado.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div>
          <p className="eyebrow-morae mb-2">Ingredientes</p>
          <div className="space-y-1.5">
            {form.ingredientes.map(ing => (
              <div key={ing.insumo_id} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5">
                  <span>{ing.icono}</span>
                  <span style={{ color: 'var(--morae-espresso)' }}>{ing.nombre}</span>
                </span>
                <span style={{ color: 'var(--morae-terracota)' }} className="font-semibold">{ing.cantidad_requerida} {ing.unidad_medida}</span>
              </div>
            ))}
          </div>
        </div>

        {form.preparacion && (
          <div>
            <p className="eyebrow-morae mb-1">Preparación</p>
            <p className="text-xs leading-relaxed line-clamp-4" style={{ color: 'var(--morae-text-muted)' }}>{form.preparacion}</p>
          </div>
        )}
      </div>
      <p className="text-xs text-center" style={{ color: 'var(--morae-text-soft)' }}>
        Puedes editar los metadatos después de guardar.<br/>
        Para modificar ingredientes, usa &ldquo;Crear variante&rdquo;.
      </p>
    </div>
  );
}
/* [END OF MODIFICATION]: EtapaConfirmacion.jsx — extraído sin cambios de comportamiento. */