/* [FILE]: src/features/almacen/components/HistorialModal.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — integra useModalAccesible (Fase 2 WCAG)
*/
/**
 * @module almacen/components/HistorialModal
 * @description Modal de trazabilidad inmutable de un insumo.
 * Renderiza el timeline de movimientos capturados por el trigger de DB.
 *
 * @param {object}   props
 * @param {boolean}  props.isOpen
 * @param {string}   props.nombreInsumo
 * @param {Array}    props.historialData  - filas de insumos_historial
 * @param {Function} props.onClose
 */

import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export function HistorialModal({ isOpen, nombreInsumo, historialData, onClose }) {
  // El hook se ejecuta antes del return condicional para cumplir con las Rules of Hooks
  const { containerRef, titleId } = useModalAccesible(isOpen, onClose);

  if (!isOpen) return null;

  const badgeColor = (accion) => {
    if (accion === 'REGISTRO')    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (accion === 'SOFT-DELETE') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (accion === 'COMPRA')      return 'bg-blue-50 text-blue-700 border-blue-200';
    if (accion === 'CORRECCION')  return 'bg-purple-50 text-purple-700 border-purple-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const dotColor = (accion) => {
    if (accion === 'REGISTRO')    return 'bg-emerald-400 ring-emerald-200';
    if (accion === 'SOFT-DELETE') return 'bg-rose-400 ring-rose-200';
    if (accion === 'COMPRA')      return 'bg-blue-400 ring-blue-200';
    if (accion === 'CORRECCION')  return 'bg-purple-400 ring-purple-200';
    return 'bg-[#C18276] ring-[#C18276]/30';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A1521]/40 backdrop-blur-md animate-fadeIn">
      <div 
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="bg-white rounded-2xl border border-[#C18276]/20 w-full max-w-lg shadow-xl overflow-hidden animate-scale-up"
      >

        {/* Cabecera */}
        <div className="p-5 border-b border-[#C18276]/10 bg-[#F9F6F0]/40 flex justify-between items-center">
          <div>
            <h3 id={titleId} className="font-serif font-bold text-base text-[#4A1521]">Historial de Trazabilidad</h3>
            <p className="text-[11px] text-[#C18276] mt-0.5">
              Auditoría inmutable:{' '}
              <span className="font-bold underline">{nombreInsumo}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xl font-bold text-[#C18276] hover:text-[#4A1521] transition-colors"
          >
            &times;
          </button>
        </div>

        {/* Cuerpo — timeline */}
        <div className="p-5 max-h-96 overflow-y-auto space-y-3 no-scrollbar">
          {historialData.length === 0 ? (
            <p className="text-center py-6 text-xs text-[#C18276] font-medium italic">
              No se registran mutaciones en esta ficha contable.
            </p>
          ) : (
            historialData.map((log, index) => {
              if (log._error) {
                return (
                  <div key="error-log" className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-medium">
                    ⚠️ No se pudo extraer la traza: {log._error}
                  </div>
                );
              }
              const esUltimo     = index === historialData.length - 1;
              const nombreCambio = log.nombre_insumo && log.nombre_insumo !== nombreInsumo;
              return (
                <div key={log.id ?? index} className="flex gap-3">
                  {/* Conector de línea de tiempo */}
                  <div className="flex flex-col items-center flex-shrink-0 pt-1">
                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ring-2 ring-offset-1 ${dotColor(log.accion_realizada)}`} />
                    {!esUltimo && <div className="w-px flex-1 min-h-[24px] bg-[#C18276]/15 mt-1" />}
                  </div>
                  {/* Nodo de contenido */}
                  <div className="flex-1 pb-4">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${badgeColor(log.accion_realizada)}`}>
                        {log.accion_realizada}
                      </span>
                      <span className="text-[10px] text-[#C18276] font-medium">
                        {new Date(log.created_at).toLocaleString('es-CO')}
                      </span>
                    </div>
                    {nombreCambio && (
                      <p className="text-[10px] text-amber-600 font-semibold mb-1.5 flex items-center gap-1">
                        <span>✏️</span>
                        Nombre en este momento:{' '}
                        <span className="underline">{log.nombre_insumo}</span>
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-2 bg-[#F9F6F0]/60 p-2 rounded-lg border border-[#C18276]/10 text-[10px] text-[#C18276]">
                      <p>Cantidad: <span className="font-bold text-[#4A1521]">{log.cantidad_historica ?? '—'}</span></p>
                      <p>Costo: <span className="font-bold text-[#4A1521]">
                        {log.costo_historico != null
                          ? `$${parseFloat(log.costo_historico).toLocaleString('es-CO')}`
                          : '—'}
                      </span></p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#C18276]/10 bg-[#F9F6F0]/20 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#4A1521] text-[#F9F6F0] rounded-xl text-xs font-medium hover:bg-[#5c1f2e] transition-all"
          >
            Cerrar Vista
          </button>
        </div>

      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: HistorialModal.jsx — integra
   useModalAccesible. Hook reposicionado antes del early return para
   respetar Rules of Hooks. Sin cambios visuales ni de comportamiento
   del timeline. */