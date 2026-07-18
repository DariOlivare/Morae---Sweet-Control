/* [FILE]: src/features/recetario/components/ModalNombrarVariante.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo componente, DT-VARIANTE-RECETA-INCOMPLETA
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Modal ligero — pide el nombre de la variante antes
 *    de invocar convertirVarianteReceta. Sugiere "{original} (variante)"
 *    como default editable [HEURÍSTICA — no especificado en el ticket].
 *    z-[70]: por encima de WizardDrawer (z-50) y de InsumoDrawer
 *    flotante (z-60) de DT-15, ya que puede abrirse con ambos detrás.
 * ------------------------------------------------------------
 */
import { useState, useEffect } from 'react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export function ModalNombrarVariante({ isOpen, nombreOriginal, loading, onConfirmar, onCancelar }) {
  const [nombre, setNombre] = useState('');
  const { containerRef, titleId } = useModalAccesible(isOpen, onCancelar);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset intencional del input al abrir el modal, no sincronización con sistema externo
    if (isOpen) setNombre(nombreOriginal ? `${nombreOriginal} (variante)` : '');
   }, [isOpen, nombreOriginal]);

  if (!isOpen) return null;

  const esValido = nombre.trim().length >= 3;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.35)' }}
      onClick={loading ? undefined : onCancelar}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="card-morae w-full max-w-sm morae-scale-up"
        onClick={e => e.stopPropagation()}
      >

        <div className="px-6 py-5" style={{ borderBottom: '1px solid var(--morae-border-soft)' }}>
          <p className="eyebrow-morae mb-1">Nueva variante</p>
          <h2 id={titleId} className="font-serif text-xl" style={{ color: 'var(--morae-espresso)' }}>
            Nombra esta variante
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--morae-text-muted)' }}>
            &ldquo;{nombreOriginal}&rdquo; se conservará intacta. Esta variante se guardará como una ficha nueva e independiente.
          </p>
        </div>

        <div className="px-6 py-5">
          <label className="eyebrow-morae block mb-2">Nombre de la variante</label>
          <input
            type="text"
            maxLength={80}
            autoFocus
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            disabled={loading}
            className="input-morae-box"
          />
        </div>

        <div className="flex gap-3 px-6 pb-5">
          <button
            type="button" onClick={onCancelar} disabled={loading}
            className="btn-morae-ghost flex-1 justify-center"
            style={{ border: '1px solid var(--morae-border)' }}
          >
            Cancelar
          </button>
          <button
            type="button" disabled={!esValido || loading}
            onClick={() => onConfirmar(nombre.trim())}
            className="btn-morae flex-1 justify-center"
          >
            {loading ? 'Creando...' : 'Crear variante'}
          </button>
        </div>

      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalNombrarVariante.jsx — nuevo. Input de
   nombre + confirmación, sin lógica de negocio (delega a
   handleCrearVariante del hook). */