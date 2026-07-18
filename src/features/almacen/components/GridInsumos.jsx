/* [FILE]: src/features/almacen/components/GridInsumos.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de Insumos.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Grid de InsumoCard con sus 3 estados (loading
 *    skeleton / vacío / lista) + banner de alertas masivas (≥5).
 *    Puramente presentacional — toda la data ya viene filtrada del
 *    padre (filteredInsumos).
 * ------------------------------------------------------------
 */
import { InsumoCard } from './InsumoCard';
import { DIAS_ALERTA_INACTIVIDAD } from '../constants';

export function GridInsumos({
  loading, filteredInsumos, totalAlertas,
  userRole, actionLoading, tieneAlerta,
  onEdit, onHistorial, onRevision, onDelete, onNuevaCompra,
  onCorregirCosto, // ← FIX: eslabón faltante — DT-EDICION-COSTO-PENDIENTE
  onVerTodasAlertas,
}) {
  return (
    <section className="px-6 pb-20 pt-10 sm:px-10 lg:px-14">

      {/* Banner alertas masivas */}
      {totalAlertas >= 5 && (
        <div
          className="mb-8 flex items-center justify-between gap-4 p-4 rounded-md morae-enter"
          style={{
            backgroundColor: 'var(--morae-warning-bg)',
            border:          '1px solid var(--morae-warning-border)',
          }}
        >
          <p className="text-sm" style={{ color: 'var(--morae-warning-text)' }}>
            <strong>{totalAlertas} insumos</strong> llevan más de{' '}
            {DIAS_ALERTA_INACTIVIDAD} días sin registrar una compra.
          </p>
          <button
            type="button"
            onClick={onVerTodasAlertas}
            className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded transition-colors"
            style={{
              backgroundColor: 'var(--morae-warning-text)',
              color:           'white',
            }}
          >
            Ver todas
          </button>
        </div>
      )}

      {/* Estados */}
      {loading ? (
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card-morae animate-pulse">
              <div
                className="w-full"
                style={{
                  aspectRatio:     '4/3',
                  backgroundColor: 'var(--morae-secondary)',
                }}
              />
              <div className="px-4 py-4 space-y-3">
                <div className="h-4 rounded w-3/4" style={{ backgroundColor: 'var(--morae-border)' }} />
                <div className="h-3 rounded w-1/2" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
              </div>
            </div>
          ))}
        </div>
      ) : filteredInsumos.length === 0 ? (
        <div
          className="grid place-items-center text-center"
          style={{ minHeight: 280, borderTop: '1px solid var(--morae-border)', borderBottom: '1px solid var(--morae-border)' }}
        >
          <div>
            <p className="font-serif text-2xl mb-2" style={{ color: 'var(--morae-espresso)' }}>
              Sin coincidencias
            </p>
            <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>
              Prueba otra búsqueda o categoría.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {filteredInsumos.map((insumo, index) => (
            <div
              key={insumo.id}
              className="morae-enter"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <InsumoCard
                insumo={insumo}
                userRole={userRole}
                alerta={tieneAlerta(insumo)}
                actionLoading={actionLoading}
                onEdit={onEdit}
                onHistorial={onHistorial}
                onRevision={onRevision}
                onDelete={onDelete}
                onNuevaCompra={onNuevaCompra}
                onCorregirCosto={onCorregirCosto}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
/* [END OF MODIFICATION]: GridInsumos.jsx — extraído sin cambios de comportamiento. */