/* [FILE]: src/features/recetario/components/RecetaCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Fix definitivo de espaciado mediante mt-auto
*/
import { memo, useState } from 'react';
import { ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import { ModalConfirmacion } from '@/shared/components/ModalConfirmacion';
import { PRESENTACIONES } from '../constants';

function RecetaCardBase({ receta, userRole, actionLoading, onEdit, onSimular, onDelete }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [imgError,    setImgError]    = useState(false);

  const producible   = receta.es_producible;
  const presentacion = PRESENTACIONES.find(p => p.value === receta.tipo_presentacion);
  const acento       = receta.color_acento || 'var(--morae-terracota)';
  const tieneImagen  = receta.imagen_url && !imgError;

  return (
    <>
      <article className="group card-morae flex morae-enter h-full">

        {/* Acento de color */}
        <div className="w-1 shrink-0" style={{ backgroundColor: acento }} />

        {/* Imagen / Placeholder */}
        <div
          className="relative shrink-0 overflow-hidden self-start"
          style={{ width: 131, aspectRatio: '3/5' }}
        >
          {tieneImagen ? (
            <img
              src={receta.imagen_url}
              alt={receta.nombre}
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500
                         group-hover:scale-[1.04]"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${acento}22 0%, var(--morae-champagne) 100%)` }}
            >
              <span className="text-4xl transition-transform duration-300 group-hover:scale-110" style={{ opacity: 0.7 }}>
                {receta.icono || '🍰'}
              </span>
            </div>
          )}
        </div>

        {/* Contenido: Cambiado a justify-start para controlar el flujo */}
        <div className="flex-1 min-w-0 p-4 flex flex-col justify-start">

          {/* Bloque Superior: Nombre y Badges */}
          <div>
            <div
              className="flex items-start justify-between gap-2"
              style={{ minHeight: 30 }}
            >
              <h2
                className="font-serif text-lg leading-tight line-clamp-1"
                title={receta.nombre}
                style={{ color: 'var(--morae-espresso)' }}
              >
                {receta.nombre}
              </h2>
              <ArrowUpRight
                size={16} strokeWidth={1.6}
                className="shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                style={{ color: 'var(--morae-text-muted)' }}
              />
            </div>

            {/* Badges */}
            <div className="flex items-center gap-2 mt-1.5">
              <span className="badge-morae">{receta.categoria}</span>
              <span className="data-label-morae" style={{ letterSpacing: '0.1em' }}>
                {presentacion?.label || ''}
              </span>
              <span
                title={producible ? 'Producible con stock actual' : `Stock insuficiente: ${receta.ingrediente_limitante || 'revisar insumos'}`}
                className="inline-block rounded-full shrink-0"
                style={{
                  width: 6, height: 6,
                  backgroundColor: producible ? '#10B981' : '#F59E0B',
                }}
              />
            </div>
            
            {!producible && (
              <p
                className="flex items-center gap-1.5 mt-2 text-xs px-2 py-1 rounded"
                style={{
                  backgroundColor: 'var(--morae-warning-bg)',
                  color:           'var(--morae-warning-text)',
                  border:          '1px solid var(--morae-warning-border)',
                }}
              >
                <span aria-hidden="true">⚠</span>
                Falta: <strong>{receta.ingrediente_limitante || 'revisar insumos'}</strong>
              </p>
            )}
          </div>

          {/* Datos financieros: mt-auto empuja de manera uniforme este bloque y el de acciones hacia abajo */}
          <div
            className="grid grid-cols-3 gap-2 mt-auto pt-3"
            style={{ borderTop: '1px solid var(--morae-border-soft)' }}
          >
            <div>
              <p className="data-label-morae">Cant. base</p>
              <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
                {receta.cantidad_base} u.
              </p>
            </div>
            <div>
              <p className="data-label-morae">Costo base</p>
              <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
                ${parseFloat(receta.costo_total_base || 0).toLocaleString('es-CO', { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div>
              <p className="data-label-morae">Por unidad</p>
              <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
                ${parseFloat(receta.costo_por_unidad || 0).toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {/* Acciones — Al no haber justify-between, mantiene una distancia simétrica perfecta con los datos financieros */}
          <div
            className="flex items-center justify-between gap-1 mt-3 pt-3 opacity-0 group-hover:opacity-100
                       transition-opacity duration-200"
            style={{ borderTop: '1px solid var(--morae-border-soft)' }}
          >
            <button
              type="button"
              onClick={() => onSimular(receta)}
              className="text-xs font-medium px-2 py-1 rounded transition-colors"
              style={{ color: 'var(--morae-terracota)' }}
            >
              Ver y simular
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onEdit(receta)}
                title="Editar"
                className="p-1.5 rounded transition-colors"
                style={{ color: 'var(--morae-text-muted)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--morae-espresso)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--morae-text-muted)'}
              >
                <Pencil size={13} strokeWidth={1.8} />
              </button>

              {userRole === 'admin' && (
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setConfirmOpen(true)}
                  title="Dar de baja"
                  className="p-1.5 rounded transition-colors"
                  style={{ color: 'var(--morae-text-muted)' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#E11D48'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--morae-text-muted)'}
                >
                  <Trash2 size={13} strokeWidth={1.8} />
                </button>
              )}
            </div>
          </div>
        </div>
      </article>

      <ModalConfirmacion
        isOpen={confirmOpen}
        titulo="Retirar receta del recetario"
        mensaje={`¿Confirmas la baja de "${receta.nombre}"? El historial de costos se conservará intacto.`}
        labelConfirmar="Dar de baja"
        variante="danger"
        loading={actionLoading}
        onConfirmar={() => { setConfirmOpen(false); onDelete(receta.id, receta.nombre); }}
        onCancelar={() => setConfirmOpen(false)}
      />
    </>
  );
}

export const RecetaCard = memo(RecetaCardBase);
/* [END OF MODIFICATION]: RecetaCard v3.1 — sin click global, acciones explícitas, unificado con InsumoCard */