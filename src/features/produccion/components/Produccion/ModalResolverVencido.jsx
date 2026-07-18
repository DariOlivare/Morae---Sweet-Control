/* [FILE]: src/features/produccion/components/Produccion/ModalResolverVencido.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { useState } from 'react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export default function ModalResolverVencido({ isOpen, onClose, onResolver, lote, loading }) {
  const [paso, setPaso] = useState(1);

  const handleClose = () => { setPaso(1); onClose(); };

  const { containerRef, titleId } = useModalAccesible(isOpen && !!lote, handleClose);

  if (!isOpen || !lote) return null;

  const unidadesPerdidas = lote.unidades_producidas - lote.unidades_vendidas;
  const costoPerdida = ((unidadesPerdidas / lote.unidades_producidas) * lote.costo_total).toFixed(0);
  const fmt = (n) => `$${Number(n).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;
  const handleResolver = (tipo) => { onResolver(lote.id, tipo); setPaso(1); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm" style={{ backgroundColor: 'rgba(42,27,20,0.35)' }} onClick={handleClose}>
      <div className="card-morae w-full max-w-sm morae-scale-up" ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={e => e.stopPropagation()}>
        <div className="p-5" style={{ backgroundColor: '#7F1D1D' }}>
          <div className="flex justify-between items-start">
            <div>
              <h2 id={titleId} className="font-serif text-lg text-white">Lote vencido</h2>
              <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.65)' }}>{lote.codigo_lote} · {unidadesPerdidas} und sin vender</p>
            </div>
            <button onClick={handleClose} style={{ color: 'rgba(255,255,255,0.6)' }}>✕</button>
          </div>
          <div className="flex gap-1.5 mt-3">{[1, 2].map(n => <div key={n} className="h-1 flex-1 rounded-full" style={{ backgroundColor: paso >= n ? 'var(--morae-terracota)' : 'rgba(255,255,255,0.2)' }} />)}</div>
        </div>

        <div className="p-5">
          {paso === 1 && (
            <>
              <p className="text-sm font-semibold mb-1" style={{ color: 'var(--morae-espresso)' }}>¿Este lote se llegó a producir realmente?</p>
              <p className="text-xs mb-5" style={{ color: 'var(--morae-text-muted)' }}>Confirma si los ingredientes fueron utilizados.</p>
              <div className="p-3 rounded-md mb-5 text-xs" style={{ backgroundColor: 'var(--morae-error-bg)', border: '1px solid var(--morae-error-border)' }}>
                <div className="flex justify-between mb-1"><span style={{ color: 'var(--morae-text-muted)' }}>Unidades sin vender</span><span className="font-bold" style={{ color: '#7F1D1D' }}>{unidadesPerdidas}</span></div>
                <div className="flex justify-between"><span style={{ color: 'var(--morae-text-muted)' }}>Pérdida estimada</span><span className="font-bold" style={{ color: 'var(--morae-error-text)' }}>{fmt(costoPerdida)}</span></div>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => handleResolver('perdida_total')} disabled={loading} className="w-full py-2.5 rounded text-sm font-bold disabled:opacity-50" style={{ backgroundColor: '#7F1D1D', color: 'white' }}>Sí, se produjo → registrar pérdida</button>
                <button onClick={() => setPaso(2)} disabled={loading} className="btn-morae-ghost w-full justify-center" style={{ border: '1px solid var(--morae-border)' }}>No, no se llegó a producir</button>
              </div>
            </>
          )}
          {paso === 2 && (
            <>
              <button onClick={() => setPaso(1)} className="text-xs mb-4" style={{ color: 'var(--morae-terracota)' }}>← Volver</button>
              <p className="text-sm font-semibold mb-1" style={{ color: 'var(--morae-espresso)' }}>¿Los ingredientes están intactos?</p>
              <p className="text-xs mb-5" style={{ color: 'var(--morae-text-muted)' }}>Si no se usaron, puedes reincorporarlos al almacén.</p>
              <div className="flex flex-col gap-2">
                <button onClick={() => handleResolver('reincorporar')} disabled={loading} className="w-full py-2.5 rounded text-sm font-bold border-2 disabled:opacity-50" style={{ borderColor: 'var(--morae-terracota)', color: 'var(--morae-terracota)', backgroundColor: 'rgba(193,112,96,0.06)' }}>
                  Sí, reincorporar al almacén
                </button>
                <button onClick={() => handleResolver('perdida_total')} disabled={loading} className="w-full py-2.5 rounded text-sm font-medium disabled:opacity-50" style={{ backgroundColor: 'var(--morae-error-bg)', color: '#7F1D1D' }}>
                  No, registrar como pérdida total
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalResolverVencido v3 */