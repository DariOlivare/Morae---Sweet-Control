/* [FILE]: src/features/produccion/components/Calculadora/ModalConfirmarLote.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { useState } from 'react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export default function ModalConfirmarLote({
  isOpen, onClose, onConfirmar,
  receta, unidades,
  costoTotal, precioUnitario,
  registrando,
}) {
  const [notas, setNotas] = useState('');

  const handleClose = () => {
    if (registrando) return;
    setNotas('');
    onClose();
  };

  // Escape ahora pasa por la misma guarda: si registrando=true, no cierra.
  const { containerRef, titleId } = useModalAccesible(isOpen && !!receta, handleClose);

  if (!isOpen || !receta) return null;

  const gananciaTotal = (precioUnitario - (costoTotal / unidades)) * unidades;
  const fmt = (n) => `$${Number(n).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;

  const handleConfirmar = () => {
    onConfirmar(notas.trim() || null);
    setNotas('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.30)' }}
      onClick={handleClose}
    >
      <div className="card-morae w-full max-w-md morae-scale-up" ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="px-6 py-5" style={{ borderBottom: '1px solid var(--morae-border-soft)' }}>
          <p className="eyebrow-morae mb-1">Última confirmación</p>
          <h2 id={titleId} className="font-serif text-xl" style={{ color: 'var(--morae-espresso)' }}>
            ¿Registrar este lote?
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--morae-text-muted)' }}>
            Esta acción descontará los ingredientes del almacén
          </p>
        </div>

        <div className="px-6 py-5">
          {/* Resumen del lote */}
          <div
            className="rounded-md p-4 mb-5"
            style={{ backgroundColor: 'var(--morae-ivory)', border: '1px solid var(--morae-border-soft)' }}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-3xl">{receta.icono ?? '🍰'}</span>
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--morae-espresso)' }}>{receta.nombre}</p>
                <p className="text-xs" style={{ color: 'var(--morae-terracota)' }}>{unidades} unidades a producir</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'Costo total',   valor: fmt(costoTotal) },
                { label: 'Precio/und',    valor: fmt(precioUnitario) },
                { label: 'Ganancia est.', valor: fmt(gananciaTotal), color: gananciaTotal >= 0 ? 'var(--morae-success-text)' : 'var(--morae-error-text)' },
              ].map(item => (
                <div
                  key={item.label}
                  className="rounded-md py-2 px-1"
                  style={{ backgroundColor: 'var(--morae-champagne)', border: '1px solid var(--morae-border-soft)' }}
                >
                  <p className="text-xs font-bold" style={{ color: item.color ?? 'var(--morae-espresso)' }}>{item.valor}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--morae-text-muted)' }}>{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Campo de notas */}
          <div className="mb-5">
            <label className="eyebrow-morae block mb-2">
              Notas del lote <span className="normal-case font-normal tracking-normal">(opcional)</span>
            </label>
            <textarea
              value={notas}
              onChange={e => setNotas(e.target.value)}
              placeholder="Ej: Producción para pedido del sábado, ajuste de receta…"
              rows={2}
              maxLength={200}
              disabled={registrando}
              className="input-morae-box resize-none"
            />
          </div>

          {/* Advertencia */}
          <p className="text-xs text-center mb-5" style={{ color: 'var(--morae-text-muted)' }}>
            ⚠️ Los ingredientes se descontarán del almacén al confirmar
          </p>

          {/* CTAs */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={registrando}
              className="btn-morae-ghost flex-1 justify-center"
              style={{ border: '1px solid var(--morae-border)' }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmar}
              disabled={registrando}
              className="btn-morae flex-1 justify-center"
            >
              {registrando
                ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Registrando…</>
                : 'Confirmar registro'
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalConfirmarLote v3 — editorial, lógica preservada */