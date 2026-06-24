/* [FILE]: src/features/produccion/components/Produccion/TabProduccionActiva.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de Produccion.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: userRole se propaga a LoteCard tal como quedó
 *    establecido en el fix de RBAC visual (admin/operador pueden
 *    resolver lotes vencidos, visor solo visualiza). No se reintroduce
 *    el bug — esta prop es obligatoria, no opcional, en este punto.
 * ✨ NOTA FRONTEND: Tab "Producción activa" extraído de Produccion.jsx
 *    tal cual estaba — mismo grid responsive, mismos 3 estados
 *    (cargando / vacío / lista).
 * ------------------------------------------------------------
 */
import LoteCard from './LoteCard';

export default function TabProduccionActiva({
  lotesActivos,
  cargando,
  userRole,
  loadingPorLote,
  onVerIngredientes,
  onRegistrarVenta,
  onResolverVencido,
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
    </section>
  );
}
/* [END OF MODIFICATION]: TabProduccionActiva.jsx — extraído sin cambios
   de lógica; userRole llega como prop explícita desde el orquestador,
   preservando el fix de RBAC visual aplicado en la ronda anterior. */
