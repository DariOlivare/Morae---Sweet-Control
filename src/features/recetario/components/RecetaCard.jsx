/* [FILE]: src/features/recetario/components/RecetaCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module recetario/components/RecetaCard
 * @description Ficha horizontal individual de una receta en el grid.
 * Incluye dot de producibilidad, datos financieros y ModalConfirmacion
 * para reemplazar window.confirm en el soft-delete (DT-05).
 */
import { useState } from 'react';
import { ModalConfirmacion } from '@/shared/components/ModalConfirmacion';
import { PRESENTACIONES } from '../constants';

/**
 * @param {object}   props
 * @param {object}   props.receta
 * @param {string}   props.userRole
 * @param {boolean}  props.actionLoading
 * @param {Function} props.onEdit         - (receta) => void
 * @param {Function} props.onSimular      - (receta) => void
 * @param {Function} props.onDelete       - (id, nombre) => void
 */
export function RecetaCard({ receta, userRole, actionLoading, onEdit, onSimular, onDelete }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const producible   = receta.es_producible;
  const presentacion = PRESENTACIONES.find(p => p.value === receta.tipo_presentacion);

  return (
    <>
      <div className="group relative bg-white rounded-2xl border border-[#C18276]/15 p-5
        shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex gap-4">

        {/* Acento de color lateral */}
        <div className="w-1 rounded-full flex-shrink-0 self-stretch"
          style={{ backgroundColor: receta.color_acento || '#C18276' }} />

        {/* Ícono */}
        <div className="flex-shrink-0 flex items-center justify-center w-14 h-14 rounded-2xl text-3xl shadow-sm"
          style={{ backgroundColor: (receta.color_acento || '#C18276') + '18' }}>
          {receta.icono || '🍰'}
        </div>

        {/* Contenido */}
        <div className="flex-1 min-w-0">

          {/* Nombre + dot producibilidad */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-serif font-bold text-base text-[#4A1521] truncate">
                  {receta.nombre}
                </h4>
                <span
                  title={producible
                    ? 'Producible con stock actual'
                    : `Stock insuficiente: ${receta.ingrediente_limitante || 'revisar insumos'}`}
                  className={`flex-shrink-0 w-2 h-2 rounded-full ${producible ? 'bg-emerald-400' : 'bg-amber-400'}`}
                />
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="px-2 py-0.5 bg-[#C18276]/10 text-[#C18276] rounded text-[10px] font-semibold">
                  {receta.categoria}
                </span>
                <span className="text-[10px] text-[#C18276]/60">
                  {presentacion?.svg || '✦'} {presentacion?.label || ''}
                </span>
              </div>
            </div>
          </div>

          {/* Datos financieros */}
          <div className="grid grid-cols-3 gap-2 bg-[#F9F6F0]/60 p-2.5 rounded-xl border border-[#C18276]/8">
            <div>
              <p className="text-[9px] uppercase font-bold tracking-widest text-[#C18276]/70">Cant. base</p>
              <p className="text-xs font-bold text-[#4A1521] mt-0.5">{receta.cantidad_base} u.</p>
            </div>
            <div>
              <p className="text-[9px] uppercase font-bold tracking-widest text-[#C18276]/70">Costo base</p>
              <p className="text-xs font-bold text-[#4A1521] mt-0.5">
                ${parseFloat(receta.costo_total_base || 0).toLocaleString('es-CO', { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div>
              <p className="text-[9px] uppercase font-bold tracking-widest text-[#C18276]/70">Por unidad</p>
              <p className="text-xs font-bold text-[#4A1521] mt-0.5">
                ${parseFloat(receta.costo_por_unidad || 0).toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {/* Ingrediente limitante */}
          {!producible && receta.ingrediente_limitante && (
            <p className="text-[10px] text-amber-600 mt-2 flex items-center gap-1">
              <span>⚠️</span>
              Stock insuficiente: <span className="font-semibold ml-1">{receta.ingrediente_limitante}</span>
            </p>
          )}

          {/* Acciones */}
          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#C18276]/8
            opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
            <span className="text-[10px] text-[#C18276]/50">
              {receta.total_ingredientes} ingrediente{receta.total_ingredientes !== 1 ? 's' : ''}
            </span>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => onSimular(receta)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold
                  bg-[#4A1521] text-white rounded-lg hover:bg-[#5c1f2e] transition-all">
                ⚖️ Ver y Simular
              </button>
              <button type="button" onClick={() => onEdit(receta)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold
                  bg-[#F9F6F0] hover:bg-[#C18276]/10 rounded-lg transition-all text-[#4A1521]">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Editar
              </button>
              {userRole === 'admin' && (
                <button type="button" disabled={actionLoading}
                  onClick={() => setConfirmOpen(true)}
                  className="p-1.5 rounded-lg text-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all"
                  title="Dar de baja receta">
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
      </div>

      {/* DT-05 — reemplaza window.confirm */}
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
/* [END OF MODIFICATION]: RecetaCard con ModalConfirmacion — DT-05 cerrado en recetario */