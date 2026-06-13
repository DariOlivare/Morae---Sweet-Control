/* [FILE]: src/features/almacen/components/InsumoCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module almacen/components/InsumoCard
 * @description Ficha visual individual de un insumo en el grid.
 * Muestra datos financieros, badge de alerta y acciones contextuales.
 */
import { useState } from 'react';
import { ModalConfirmacion } from '@/shared/components/ModalConfirmacion';

/**
 * @param {object}   props
 * @param {object}   props.insumo         - Datos del insumo desde la RPC
 * @param {string}   props.userRole       - 'admin' | 'operador'
 * @param {boolean}  props.alerta         - true si supera DIAS_ALERTA_INACTIVIDAD
 * @param {boolean}  props.actionLoading
 * @param {Function} props.onEdit         - (insumo) => void
 * @param {Function} props.onHistorial    - (id, nombre) => void
 * @param {Function} props.onRevision     - (insumo) => void
 * @param {Function} props.onDelete       - (id, nombre) => void
 */
export function InsumoCard({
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

  const costoPorUnidad =
    insumo.cantidad_comprada > 0
      ? insumo.costo_total / insumo.cantidad_comprada
      : 0;

  return (
    <>
      <div
        className={`group relative bg-white rounded-2xl border p-5 shadow-sm
          hover:shadow-lg hover:-translate-y-1 transition-all duration-300
          flex flex-col justify-between cursor-default
          ${alerta
            ? 'border-amber-200 hover:bg-amber-50/30 hover:border-amber-300'
            : 'border-[#C18276]/15 hover:bg-[#FDF9F5] hover:border-[#C18276]/30'
          }`}
      >
        {/* Badge de alerta */}
        {alerta && (
          <div
            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400
              border-2 border-white flex items-center justify-center shadow-sm z-10"
            title="Sin compra registrada en más de 30 días"
          >
            <span className="text-[9px] leading-none">⚠</span>
          </div>
        )}

        {/* Cabecera */}
        <div>
          <div className="flex items-start gap-3 mb-4">
            <span className="text-2xl p-2.5 bg-[#F9F6F0] group-hover:bg-white rounded-xl
              shadow-sm group-hover:scale-110 transition-all duration-300 flex-shrink-0">
              {insumo.icono || '🍮'}
            </span>
            <div className="min-w-0 flex-1">
              <h4 className="font-serif font-bold text-base text-[#4A1521] tracking-tight
                leading-tight truncate">
                {insumo.nombre}
              </h4>
              <span className="inline-block px-2 py-0.5 bg-[#C18276]/10 text-[#C18276]
                rounded-md text-[10px] font-semibold mt-1 tracking-wide">
                {insumo.categoria || 'Repostería'}
              </span>
            </div>
          </div>

          {/* Datos financieros */}
          <div className="grid grid-cols-2 gap-2 bg-[#F9F6F0]/50 group-hover:bg-[#F9F6F0]/80
            p-3 rounded-xl border border-[#C18276]/5 transition-colors duration-300">
            <div>
              <p className="text-[9px] uppercase font-bold tracking-widest text-[#C18276]/70">Disponible</p>
              <p className="text-xs font-bold text-[#4A1521] mt-0.5">
                {insumo.cantidad_comprada} {insumo.unidad_medida}
              </p>
            </div>
            <div>
              <p className="text-[9px] uppercase font-bold tracking-widest text-[#C18276]/70">Inversión</p>
              <p className="text-xs font-bold text-[#4A1521] mt-0.5">
                ${insumo.costo_total.toLocaleString('es-CO', { maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="col-span-2 pt-2 border-t border-[#C18276]/10 mt-1">
              <p className="text-[9px] uppercase font-bold tracking-widest text-[#C18276]/70">Costo Unitario</p>
              <p className="text-xs font-semibold text-[#4A1521] mt-0.5">
                ${costoPorUnidad.toLocaleString('es-CO', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} / {insumo.unidad_medida}
              </p>
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex justify-between items-center mt-4 pt-3 border-t border-[#C18276]/10
          opacity-100 sm:opacity-0 sm:group-hover:opacity-100
          translate-y-1 sm:group-hover:translate-y-0 transition-all duration-200">

          <button
            type="button"
            onClick={() => onHistorial(insumo.id, insumo.nombre)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold
              text-[#C18276] hover:text-[#4A1521] hover:bg-[#C18276]/8 rounded-lg transition-all"
            title="Ver historial de movimientos"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Historial
          </button>

          <div className="flex items-center gap-1.5">
            {alerta ? (
              <button
                type="button"
                onClick={() => onRevision(insumo)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold
                  bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg
                  transition-all text-amber-700"
                title="Revisar estado del insumo"
              >
                <span className="text-sm leading-none">🔄</span>
                Revisar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onEdit(insumo)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold
                  bg-[#F9F6F0] hover:bg-[#C18276]/10 rounded-lg transition-all text-[#4A1521]"
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Editar
              </button>
            )}

            {userRole === 'admin' && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setConfirmOpen(true)}
                className="p-1.5 rounded-lg text-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all"
                title="Dar de baja insumo"
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6"/><path d="M14 11v6"/>
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal de confirmación de baja — reemplaza window.confirm */}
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
/* [END OF MODIFICATION]: InsumoCard con ModalConfirmacion integrado */