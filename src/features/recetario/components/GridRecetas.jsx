/* [FILE]: src/features/recetario/components/GridRecetas.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de Recetas.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Grid de RecetaCard con sus 3 estados (loading
 *    skeleton / vacío / lista). El mensaje de "vacío" cambia según si
 *    hay filtros activos — se preserva esa lógica condicional exacta.
 * ------------------------------------------------------------
 */
import { RecetaCard } from './RecetaCard';

export function GridRecetas({
  loading, recetasFiltradas, searchTerm, catFiltro,
  userRole, actionLoading,
  onEdit, onSimular, onDelete,
}) {
  return (
    <section className="px-6 pb-20 sm:px-10 lg:px-14">
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card-morae flex animate-pulse" style={{ height: 140 }}>
              <div style={{ width: 132, backgroundColor: 'var(--morae-secondary)' }} />
              <div className="flex-1 p-4 space-y-2">
                <div className="h-4 rounded w-2/3" style={{ backgroundColor: 'var(--morae-border)' }} />
                <div className="h-3 rounded w-1/3" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
              </div>
            </div>
          ))}
        </div>
      ) : recetasFiltradas.length === 0 ? (
        <div
          className="grid place-items-center text-center"
          style={{ minHeight: 280, borderTop: '1px solid var(--morae-border)', borderBottom: '1px solid var(--morae-border)' }}
        >
          <div>
            <p className="font-serif text-2xl mb-2" style={{ color: 'var(--morae-espresso)' }}>
              {searchTerm || catFiltro !== 'Todos' ? 'Sin coincidencias' : 'El recetario está vacío'}
            </p>
            <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>
              {searchTerm || catFiltro !== 'Todos' ? 'Prueba otra búsqueda o categoría.' : 'Crea tu primera receta.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {recetasFiltradas.map((receta, index) => (
            <div key={receta.id} className="morae-enter" style={{ animationDelay: `${index * 60}ms` }}>
              <RecetaCard
                receta={receta}
                userRole={userRole}
                actionLoading={actionLoading}
                onEdit={onEdit}
                onSimular={onSimular}
                onDelete={onDelete}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
/* [END OF MODIFICATION]: GridRecetas.jsx — extraído sin cambios de comportamiento. */