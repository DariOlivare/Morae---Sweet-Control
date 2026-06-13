/* [FILE]: src/features/almacen/components/RevisionModal.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module almacen/components/RevisionModal
 * @description Modal de revisión para insumos con alerta de inactividad.
 * Ofrece dos acciones: acknowledge ("Todo en orden") o abrir edición.
 *
 * @param {object}   props
 * @param {boolean}  props.isOpen
 * @param {object}   props.insumo         - insumo bajo revisión
 * @param {number}   props.diasAlerta
 * @param {boolean}  props.actionLoading
 * @param {Function} props.onAccion       - ('ok'|'editar') => void
 * @param {Function} props.onClose
 */
export function RevisionModal({
  isOpen,
  insumo,
  diasAlerta,
  actionLoading,
  onAccion,
  onClose,
}) {
  if (!isOpen || !insumo) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A1521]/40 backdrop-blur-md">
      <div className="bg-white rounded-2xl border border-amber-200 w-full max-w-sm shadow-xl overflow-hidden">

        {/* Cabecera */}
        <div className="p-5 bg-amber-50/60 border-b border-amber-100 flex items-start gap-3">
          <span className="text-2xl p-2 bg-white rounded-xl shadow-sm flex-shrink-0">
            {insumo.icono}
          </span>
          <div>
            <h3 className="font-serif font-bold text-base text-[#4A1521]">{insumo.nombre}</h3>
            <p className="text-[11px] text-amber-700 font-medium mt-0.5">
              ⚠️ Sin compra registrada en más de {diasAlerta} días
            </p>
          </div>
        </div>

        {/* Opciones */}
        <div className="p-5 space-y-3">
          <p className="text-xs text-[#4A1521]/70 leading-relaxed">
            ¿Cuál es el estado actual de este insumo?
          </p>

          <button
            type="button"
            disabled={actionLoading}
            onClick={() => onAccion('ok')}
            className="w-full flex items-start gap-3 p-3.5 bg-[#F9F6F0] hover:bg-[#C18276]/8
              border border-[#C18276]/15 hover:border-[#C18276]/30 rounded-xl transition-all text-left"
          >
            <span className="text-lg mt-0.5">✅</span>
            <div>
              <p className="text-xs font-bold text-[#4A1521]">Todo en orden</p>
              <p className="text-[10px] text-[#C18276] mt-0.5">
                El insumo está disponible. Registra la revisión y quita la alerta.
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={actionLoading}
            onClick={() => onAccion('editar')}
            className="w-full flex items-start gap-3 p-3.5 bg-[#F9F6F0] hover:bg-[#4A1521]/5
              border border-[#C18276]/15 hover:border-[#4A1521]/20 rounded-xl transition-all text-left"
          >
            <span className="text-lg mt-0.5">📦</span>
            <div>
              <p className="text-xs font-bold text-[#4A1521]">Necesito actualizar stock</p>
              <p className="text-[10px] text-[#C18276] mt-0.5">
                Abre el formulario de edición para registrar una nueva compra.
              </p>
            </div>
          </button>
        </div>

        {/* Pie */}
        <div className="px-5 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-xs text-[#C18276] hover:text-[#4A1521] font-medium transition-colors"
          >
            Cancelar
          </button>
        </div>

      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: RevisionModal — acknowledge de alertas de inactividad */