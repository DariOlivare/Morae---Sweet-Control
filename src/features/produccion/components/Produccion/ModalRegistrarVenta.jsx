/* [FILE]: src/features/produccion/components/Produccion/ModalRegistrarVenta.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { useState } from 'react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export default function ModalRegistrarVenta({ isOpen, onClose, onConfirmar, lote, loading }) {
  const [cantidad, setCantidad] = useState(1);

  const handleClose = () => { setCantidad(1); onClose(); };

  const { containerRef, titleId } = useModalAccesible(isOpen && !!lote, handleClose);

  if (!isOpen || !lote) return null;

  const disponibles = lote.unidades_producidas - lote.unidades_vendidas;
  const ingreso      = cantidad * lote.precio_unitario;
  const fmt = (n) => `$${Number(n).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm" style={{ backgroundColor: 'rgba(42,27,20,0.30)' }} onClick={handleClose}>
      <div className="card-morae w-full max-w-sm morae-scale-up" ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={e => e.stopPropagation()}>
        <div className="p-5" style={{ borderBottom: '1px solid var(--morae-border-soft)' }}>
          <h2 id={titleId} className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>Registrar ventas</h2>
          <p className="data-label-morae mt-1">{lote.recetas?.nombre} · {disponibles} und disponibles</p>
        </div>

        <div className="p-5">
          <label className="data-label-morae block mb-2">Unidades vendidas</label>
          <div className="flex items-center gap-3 mb-3">
            <button onClick={() => setCantidad(c => Math.max(1, c - 1))} className="w-10 h-10 rounded-md text-lg font-bold" style={{ backgroundColor: 'var(--morae-ivory)', color: 'var(--morae-espresso)' }}>−</button>
            <input
              type="number" min={1} max={disponibles} value={cantidad}
              onChange={e => setCantidad(Math.min(disponibles, Math.max(1, parseInt(e.target.value) || 1)))}
              onKeyDown={e => ['e','E','+','-','.'].includes(e.key) && e.preventDefault()}
              className="flex-1 text-center font-serif text-2xl bg-transparent outline-none py-1 border-b-2"
              style={{ borderColor: 'var(--morae-terracota)', color: 'var(--morae-espresso)' }}
            />
            <button onClick={() => setCantidad(c => Math.min(disponibles, c + 1))} className="w-10 h-10 rounded-md text-lg font-bold" style={{ backgroundColor: 'var(--morae-vino)', color: 'white' }}>+</button>
          </div>

          <button onClick={() => setCantidad(disponibles)} className="w-full text-xs py-1.5 mb-4 rounded transition-all" style={{ border: '1px solid var(--morae-border)', color: cantidad === disponibles ? 'var(--morae-vino)' : 'var(--morae-text-muted)' }}>
            Registrar todo lo disponible ({disponibles} und)
          </button>

          <div className="p-3 rounded-md mb-5 flex justify-between items-center" style={{ backgroundColor: 'var(--morae-ivory)' }}>
            <span className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>Ingreso a registrar</span>
            <span className="font-serif text-xl" style={{ color: 'var(--morae-success-text)' }}>{fmt(ingreso)}</span>
          </div>

          <div className="flex gap-3">
            <button onClick={handleClose} disabled={loading} className="btn-morae-ghost flex-1 justify-center" style={{ border: '1px solid var(--morae-border)' }}>Cancelar</button>
            <button onClick={() => onConfirmar(lote.id, cantidad)} disabled={loading} className="btn-morae flex-1 justify-center">
              {loading ? 'Guardando…' : 'Confirmar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalRegistrarVenta v3 */