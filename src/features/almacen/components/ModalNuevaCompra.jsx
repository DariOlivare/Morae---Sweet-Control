/* [FILE]: src/features/almacen/components/ModalNuevaCompra.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — modal nueva compra FIFO, componente nuevo
*/
/**
 * @module almacen/components/ModalNuevaCompra
 * @description Modal para registrar una compra real de un insumo existente.
 * Crea una nueva capa en capas_compra_insumo (es_migracion=false)
 * vía la RPC registrar_compra_insumo. Semánticamente distinto del
 * drawer de edición (que es solo para correcciones administrativas).
 *
 * @param {object}   props
 * @param {boolean}  props.isOpen
 * @param {object}   props.insumo      - insumo al que se le registra la compra
 * @param {boolean}  props.loading
 * @param {Function} props.onConfirmar - ({ cantidad, costoTotal, fechaCompra }) => void
 * @param {Function} props.onClose
 */
import { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export function ModalNuevaCompra({ isOpen, insumo, loading, onConfirmar, onClose }) {
  const [cantidad,    setCantidad]    = useState('');
  const [costoTotal,  setCostoTotal]  = useState('');
  const [fechaCompra, setFechaCompra] = useState('');
  const { containerRef, titleId } = useModalAccesible(isOpen, onClose);

  // Reset al abrir para un insumo distinto
  useEffect(() => {
     if (isOpen) {
      /* eslint-disable react-hooks/set-state-in-effect -- reset intencional
         del form al abrir el modal para un insumo (mismo patrón que
         ModalCorreccionCosto.jsx), no sincronización con sistema externo */
       setCantidad('');
       setCostoTotal('');
       setFechaCompra('');
      /* eslint-enable react-hooks/set-state-in-effect */
     }
   }, [isOpen, insumo?.id]);

  if (!isOpen || !insumo) return null;

  const cantidadNum   = parseFloat(cantidad)   || 0;
  const costoTotalNum = parseFloat(costoTotal) || 0;
  const costoUnitario = cantidadNum > 0 ? costoTotalNum / cantidadNum : 0;
  const esValido      = cantidadNum > 0 && costoTotalNum > 0;

  const handleConfirmar = () => {
    if (!esValido) return;
    onConfirmar({
      cantidad:    cantidadNum,
      costoTotal:  costoTotalNum,
      fechaCompra: fechaCompra || null,
    });
  };

  const handleClose = () => {
    if (loading) return;
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.30)' }}
      onClick={handleClose}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="card-morae w-full max-w-sm morae-scale-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 p-5 border-b"
          style={{ borderColor: 'var(--morae-border-soft)' }}
        >
          <span
            className="grid place-items-center rounded-full shrink-0"
            style={{
              width: 36, height: 36,
              backgroundColor: 'var(--morae-secondary)',
            }}
          >
            <ShoppingCart size={16} strokeWidth={1.6} style={{ color: 'var(--morae-terracota)' }} />
          </span>
          <div className="min-w-0">
            <p className="eyebrow-morae">Nueva compra</p>
            <h3
              id={titleId}
              className="font-serif text-lg leading-tight truncate"
              style={{ color: 'var(--morae-espresso)' }}
            >
              {insumo.nombre}
            </h3>
          </div>
        </div>

        {/* Cuerpo */}
        <div className="p-5 space-y-5">

          {/* Cantidad */}
          <div>
            <label className="eyebrow-morae block mb-2">
              Cantidad comprada ({insumo.unidad_medida})
            </label>
            <input
              type="number"
              min="0.001"
              step="any"
              max="999999"
              disabled={loading}
              value={cantidad}
              onChange={e => setCantidad(e.target.value)}
              onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
              placeholder="Ej. 1000"
              className="input-morae-box"
            />
          </div>

          {/* Costo total */}
          <div>
            <label className="eyebrow-morae block mb-2">
              Costo total de la compra ($)
            </label>
            <input
              type="number"
              min="1"
              step="any"
              max="99999999"
              disabled={loading}
              value={costoTotal}
              onChange={e => setCostoTotal(e.target.value)}
              onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
              placeholder="Ej. 15000"
              className="input-morae-box"
            />
          </div>

          {/* Fecha de compra (opcional) */}
          <div>
            <label className="eyebrow-morae block mb-2">
              Fecha de compra <span className="normal-case font-normal tracking-normal" style={{ color: 'var(--morae-text-muted)' }}>(opcional — hoy si se deja vacío)</span>
            </label>
            <input
              type="date"
              disabled={loading}
              value={fechaCompra}
              onChange={e => setFechaCompra(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="input-morae-box"
            />
          </div>

          {/* Costo unitario calculado en tiempo real */}
          {esValido && (
            <div
              className="flex items-center justify-between p-3 rounded-md"
              style={{ backgroundColor: 'var(--morae-ivory)', border: '1px solid var(--morae-border-soft)' }}
            >
              <span className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>
                Costo unitario de esta capa
              </span>
              <span className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>
                ${costoUnitario.toLocaleString('es-CO', {
                  minimumFractionDigits: 4,
                  maximumFractionDigits: 4,
                })}/{insumo.unidad_medida}
              </span>
            </div>
          )}

          {/* Aviso FIFO */}
          <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>
            Esta compra crea una nueva capa de stock. Al producir, se consumirá primero el stock más antiguo (FIFO).
          </p>
        </div>

        {/* Footer */}
        <div
          className="flex gap-3 px-5 pb-5"
        >
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="btn-morae-ghost flex-1 justify-center"
            style={{ border: '1px solid var(--morae-border)' }}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirmar}
            disabled={!esValido || loading}
            className="btn-morae flex-1 justify-center"
          >
            {loading
              ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Registrando…</>
              : 'Registrar compra'
            }
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalNuevaCompra — modal nuevo, semánticamente distinto
   del drawer de edición (correcciones). Costo unitario calculado en tiempo real
   como feedback visual antes de confirmar. Fecha de compra opcional para compras
   retroactivas. */