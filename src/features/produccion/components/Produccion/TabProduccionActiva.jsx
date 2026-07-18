/* [FILE]: src/features/produccion/components/Produccion/TabProduccionActiva.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-PAGINACION-PRODUCCION: agrega PaginacionMorae
*/
import LoteCard from './LoteCard';
import { PaginacionMorae } from '@/shared/components/PaginacionMorae';
import { TAMANO_PAGINA_LOTES } from '../../constants';

export default function TabProduccionActiva({
  lotesActivos,
  cargando,
  userRole,
  loadingPorLote,
  onVerIngredientes,
  onRegistrarVenta,
  onResolverVencido,
  pagina,
  total,
  onCambiarPagina,
}) {
  return (
    <section className="px-6 pb-20 sm:px-10 lg:px-14">
      {cargando ? (
        <p className="text-center py-10 text-sm" style={{ color: 'var(--morae-text-muted)' }}>Cargando lotes…</p>
      ) : lotesActivos.length === 0 ? (
        <p className="text-center py-10 text-sm" style={{ color: 'var(--morae-text-muted)' }}>No hay lotes activos en este momento.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {lotesActivos.map(lote => (
            <LoteCard
              key={lote.id}
              lote={lote}
              userRole={userRole}
              loading={loadingPorLote[lote.id] ?? false}
              onVerIngredientes={onVerIngredientes}
              onRegistrarVenta={onRegistrarVenta}
              onResolverVencido={onResolverVencido}
            />
          ))}
        </div>
      )}

      <PaginacionMorae
        pagina={pagina}
        tamanoPagina={TAMANO_PAGINA_LOTES}
        total={total}
        onCambiarPagina={onCambiarPagina}
        loading={cargando}
      />
    </section>
  );
}
/* [END OF MODIFICATION]: TabProduccionActiva.jsx — agrega
   <PaginacionMorae> debajo del grid. userRole/RBAC visual intacto. */