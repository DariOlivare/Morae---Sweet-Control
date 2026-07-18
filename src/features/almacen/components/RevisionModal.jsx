/* [FILE]: src/features/almacen/components/RevisionModal.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { CheckCircle2, PackageSearch, X } from 'lucide-react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export function RevisionModal({
  isOpen,
  insumo,
  diasAlerta,
  actionLoading,
  onAccion,
  onClose,
}) {
  const { containerRef, titleId } = useModalAccesible(isOpen, onClose);
  if (!isOpen || !insumo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.30)' }}
      onClick={onClose}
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
          className="flex items-start gap-3 p-5 border-b"
          style={{
            backgroundColor: 'var(--morae-warning-bg)',
            borderColor:     'var(--morae-warning-border)',
          }}
        >
          <span
            className="grid shrink-0 place-items-center rounded-full"
            style={{ width: 40, height: 40, backgroundColor: 'white' }}
          >
            <span className="text-xl">{insumo.icono || '🍮'}</span>
          </span>
          <div className="flex-1 min-w-0">
            <h3
              id={titleId}
              className="font-serif text-lg leading-tight"
              style={{ color: 'var(--morae-espresso)' }}
            >
              {insumo.nombre}
            </h3>
            <p
              className="text-xs font-medium mt-0.5"
              style={{ color: 'var(--morae-warning-text)' }}
            >
              Sin compra registrada hace más de {diasAlerta} días
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0"
            style={{ color: 'var(--morae-warning-text)' }}
            aria-label="Cerrar"
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        {/* Opciones */}
        <div className="p-5 space-y-3">
          <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>
            ¿Cuál es el estado actual de este insumo?
          </p>

          <button
            type="button"
            disabled={actionLoading}
            onClick={() => onAccion('ok')}
            className="w-full flex items-start gap-3 p-4 rounded-md text-left transition-colors"
            style={{
              backgroundColor: 'var(--morae-champagne)',
              border:          '1px solid var(--morae-border-soft)',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--morae-border)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--morae-border-soft)'}
          >
            <CheckCircle2
              size={18} strokeWidth={1.6}
              className="shrink-0 mt-0.5"
              style={{ color: 'var(--morae-success-text)' }}
            />
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--morae-espresso)' }}>
                Todo en orden
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--morae-text-muted)' }}>
                El insumo está disponible. Registra la revisión y quita la alerta.
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={actionLoading}
            onClick={() => onAccion('editar')}
            className="w-full flex items-start gap-3 p-4 rounded-md text-left transition-colors"
            style={{
              backgroundColor: 'var(--morae-champagne)',
              border:          '1px solid var(--morae-border-soft)',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--morae-border)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--morae-border-soft)'}
          >
            <PackageSearch
              size={18} strokeWidth={1.6}
              className="shrink-0 mt-0.5"
              style={{ color: 'var(--morae-terracota)' }}
            />
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--morae-espresso)' }}>
                Necesito actualizar stock
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--morae-text-muted)' }}>
                Abre el formulario de nueva compra para registrar el stock disponible.
              </p>
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="px-5 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="btn-morae-ghost w-full justify-center"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: RevisionModal v3 — editorial Morae unificado */