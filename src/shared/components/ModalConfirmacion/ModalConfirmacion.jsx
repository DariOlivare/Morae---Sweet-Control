/* [FILE]: src/shared/components/ModalConfirmacion/ModalConfirmacion.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — integra useModalAccesible (Fase 2 WCAG)
*/
/**
 * @module shared/components/ModalConfirmacion
 * @description Modal de confirmación genérico. Reemplaza window.confirm
 * en cualquier módulo del sistema. Variante 'danger' para borrados.
 *
 * ✨ NOTA FRONTEND: Integra useModalAccesible — focus trap, Escape,
 *    retorno de foco y foco inicial resueltos por el hook compartido.
 *    Patrón de referencia para el resto de modales centrados del
 *    proyecto (HistorialModal, RevisionModal, ModalNuevaCompra, etc.).
 */
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export function ModalConfirmacion({
  isOpen,
  titulo,
  mensaje,
  labelConfirmar = 'Confirmar',
  variante = 'default',
  loading = false,
  onConfirmar,
  onCancelar,
}) {
  const { containerRef, titleId } = useModalAccesible(isOpen, onCancelar);

  if (!isOpen) return null;

  const btnConfirmar =
    variante === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white'
      : 'bg-[#4A1521] hover:bg-[#5c1f2e] text-white';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A1521]/40 backdrop-blur-md">
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="bg-white rounded-2xl border border-[#C18276]/20 w-full max-w-sm shadow-xl overflow-hidden animate-scale-up"
      >

        <div className="p-5 border-b border-[#C18276]/10 bg-[#F9F6F0]/40">
          <h3 id={titleId} className="font-serif font-bold text-base text-[#4A1521]">{titulo}</h3>
        </div>

        <div className="p-5">
          <p className="text-xs text-[#4A1521]/70 leading-relaxed">{mensaje}</p>
        </div>

        <div className="px-5 pb-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancelar}
            disabled={loading}
            className="px-4 py-2 text-xs font-medium bg-[#F9F6F0] text-[#4A1521] rounded-xl hover:bg-[#C18276]/10 transition-all disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={loading}
            className={`px-4 py-2 text-xs font-medium rounded-xl transition-all shadow-sm disabled:opacity-60 ${btnConfirmar}`}
          >
            {loading ? 'Procesando...' : labelConfirmar}
          </button>
        </div>

      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalConfirmacion.jsx — integra
   useModalAccesible. onCancelar hace doble función: cierre por click
   Y por Escape (mismo callback, comportamiento consistente). Sin
   cambios visuales ni de props — Insumos.jsx, Recetas.jsx y demás
   consumidores no requieren ningún cambio. */