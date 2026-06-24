/* [FILE]: src/features/almacen/components/InsumoCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { memo, useState } from 'react';
import { Clock, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { ModalConfirmacion } from '@/shared/components/ModalConfirmacion';

/**
 * @param {object}  props
 * @param {object}  props.insumo
 * @param {string}  props.userRole
 * @param {boolean} props.alerta
 * @param {boolean} props.actionLoading
 * @param {Function} props.onEdit
 * @param {Function} props.onHistorial
 * @param {Function} props.onRevision
 * @param {Function} props.onDelete
 */
function InsumoCardBase({
  insumo,
  userRole,
  alerta,
  actionLoading,
  onEdit,
  onHistorial,
  onRevision,
  onDelete,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [imgError,    setImgError]    = useState(false);

  const costoUnitario =
    insumo.cantidad_comprada > 0
      ? insumo.costo_total / insumo.cantidad_comprada
      : 0;

  const tieneImagen = insumo.imagen_url && !imgError;

  return (
    <>
      <article className="group card-morae cursor-default morae-enter">

        {/* ── Imagen / Placeholder ─────────────────────────── */}
        <div className="relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
          {tieneImagen ? (
            <img
              src={insumo.imagen_url}
              alt={insumo.nombre}
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500
                         group-hover:scale-[1.025] group-hover:saturate-[1.06]"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                background: alerta
                  ? 'linear-gradient(135deg, #FEF3C7 0%, var(--morae-champagne) 100%)'
                  : 'linear-gradient(135deg, var(--morae-secondary) 0%, var(--morae-champagne) 100%)',
              }}
            >
              <span
                className="text-5xl transition-transform duration-300 group-hover:scale-110"
                style={{ opacity: 0.65 }}
              >
                {insumo.icono || '🍮'}
              </span>
            </div>
          )}

          {/* Overlay hover sutil */}
          <div
            className="absolute inset-0 transition-colors duration-300 group-hover:bg-foreground/5"
            style={{ backgroundColor: 'transparent' }}
          />

          {/* Badge alerta */}
          {alerta && (
            <span className="badge-morae-alert absolute left-3 top-3">
              Revisar
            </span>
          )}

          {/* Acciones en hover — aparecen sobre la imagen */}
          <div
            className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1 p-2
                       opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            style={{ background: 'linear-gradient(to top, rgba(42,27,20,0.35) 0%, transparent 100%)' }}
          >
            <button
              type="button"
              onClick={() => onHistorial(insumo.id, insumo.nombre)}
              title="Historial"
              className="p-2 rounded transition-colors"
              style={{ color: 'rgba(255,255,255,0.85)' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.85)'}
            >
              <Clock size={14} strokeWidth={1.8} />
            </button>

            {alerta ? (
              <button
                type="button"
                onClick={() => onRevision(insumo)}
                title="Revisar"
                className="p-2 rounded transition-colors"
                style={{ color: 'rgba(255,255,255,0.85)' }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.85)'}
              >
                <RefreshCw size={14} strokeWidth={1.8} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onEdit(insumo)}
                title="Editar"
                className="p-2 rounded transition-colors"
                style={{ color: 'rgba(255,255,255,0.85)' }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.85)'}
              >
                <Pencil size={14} strokeWidth={1.8} />
              </button>
            )}

            {userRole === 'admin' && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setConfirmOpen(true)}
                title="Dar de baja"
                className="p-2 rounded transition-colors"
                style={{ color: 'rgba(255,255,255,0.85)' }}
                onMouseEnter={e => e.currentTarget.style.color = '#fca5a5'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.85)'}
              >
                <Trash2 size={14} strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>

        {/* ── Contenido ────────────────────────────────────── */}
        <div className="px-4 pt-4 pb-5">

          {/* Nombre + costo unitario */}
          <div
            className="flex items-start justify-between gap-3 mb-1"
            style={{ minHeight: 58 }}
          >
            <h3
              className="font-serif text-xl leading-tight transition-colors duration-200
                        group-hover:text-[var(--morae-terracota)] line-clamp-2"
              title={insumo.nombre}
              style={{ color: 'var(--morae-espresso)' }}
            >
              {insumo.nombre}
            </h3>
            <span
              className="font-serif text-base shrink-0 mt-0.5 whitespace-nowrap"
              style={{ color: 'var(--morae-espresso)' }}
            >
              ${costoUnitario.toLocaleString('es-CO', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          {/* Origen: categoría · unidad */}
          <p className="data-label-morae mb-4">
            {insumo.categoria} · {insumo.unidad_medida}
          </p>

          {/* Datos financieros */}
          <div
            className="grid grid-cols-2 pt-4"
            style={{ borderTop: '1px solid var(--morae-border-soft)' }}
          >
            <div>
              <p className="data-label-morae">Disponible</p>
              <p
                className="mt-1 text-sm font-medium"
                style={{ color: 'var(--morae-espresso)' }}
              >
                {insumo.cantidad_comprada.toLocaleString('es-CO')} {insumo.unidad_medida}
              </p>
            </div>
            <div className="text-right">
              <p className="data-label-morae">Inversión</p>
              <p
                className="mt-1 text-sm font-medium"
                style={{ color: 'var(--morae-espresso)' }}
              >
                ${insumo.costo_total.toLocaleString('es-CO', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>
        </div>
      </article>

      <ModalConfirmacion
        isOpen={confirmOpen}
        titulo="Dar de baja insumo"
        mensaje={`¿Confirmas la baja de "${insumo.nombre}"? El historial de trazabilidad se conservará intacto.`}
        labelConfirmar="Dar de baja"
        variante="danger"
        loading={actionLoading}
        onConfirmar={() => { setConfirmOpen(false); onDelete(insumo.id, insumo.nombre); }}
        onCancelar={() => setConfirmOpen(false)}
      />
    </>
  );
}

export const InsumoCard = memo(InsumoCardBase);
/* [END OF MODIFICATION]: InsumoCard v3 — editorial con imagen/fallback emoji */