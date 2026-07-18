/* [FILE]: src/features/almacen/components/KpisAlmacen.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — Fase 2 WCAG: popover accesible con teclado (ítem 5)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Bloque de 2 KPIs border-left (Insumos activos +
 *    Inversión en bodega) con popover flotante de alertas al hover.
 *    showAlertPopover se movió aquí desde el padre — solo esta sección
 *    lo consumía.
 * ------------------------------------------------------------
 */
import { useState } from 'react';

export function KpisAlmacen({ totalInsumos, totalAlertas, insumosAlerta, valorTotal, loading = false }) {
    const [showAlertPopover, setShowAlertPopover] = useState(false);

    if (loading) {
      return (
        <section className="morae-enter morae-enter-delay-1 grid grid-cols-1 gap-8 px-6 pb-10 pt-2 sm:grid-cols-2 sm:px-10 lg:px-14">
         {[...Array(2)].map((_, i) => (
           <div key={i} className="py-2 pl-6 animate-pulse" style={{ borderLeft: '2px solid var(--morae-border-soft)' }}>
             <div className="h-3 rounded w-28 mb-3" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
             <div className="h-10 rounded w-20" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
           </div>
         ))}
       </section>
     );
   }

  return (
    <section
      className="morae-enter morae-enter-delay-1 grid grid-cols-1 gap-8 px-6 pb-10 pt-2
                 sm:grid-cols-2 sm:px-10 lg:px-14"
      aria-label="Resumen del almacén"
    >
      {/* Insumos activos */}
      <div
        className="relative py-2 pl-6 transition-colors"
        style={{ borderLeft: '2px solid var(--morae-terracota)' }}
        onMouseEnter={e => e.currentTarget.style.borderLeftColor = 'var(--morae-vino)'}
        onMouseLeave={e => e.currentTarget.style.borderLeftColor = 'var(--morae-terracota)'}
      >
        <p className="data-label-morae mb-1">Insumos activos</p>
        <p className="font-playfair text-5xl" style={{ color: 'var(--morae-espresso)' }}>
          {totalInsumos}
        </p>
        
        {totalAlertas > 0 && (
          <button
            type="button"
            className="relative inline-block mt-2 text-left bg-transparent border-0 p-0"
            onMouseEnter={() => setShowAlertPopover(true)}
            onMouseLeave={() => setShowAlertPopover(false)}
            onFocus={() => setShowAlertPopover(true)}
            onBlur={() => setShowAlertPopover(false)}
            aria-expanded={showAlertPopover}
            aria-controls="popover-alertas-almacen"
          >
            <span
              className="flex items-center gap-2 text-sm cursor-default"
              style={{ color: 'var(--morae-terracota)' }}
            >
              <span aria-hidden="true" className="inline-block rounded-full" style={{ width: 6, height: 6, backgroundColor: 'var(--morae-terracota)', flexShrink: 0 }} />
              {totalAlertas} requieren revisión
            </span>

            {showAlertPopover && (
              <div
                id="popover-alertas-almacen"
                role="tooltip"
                className="absolute left-0 bottom-full mb-2 z-40 morae-scale-up"
                style={{
                  width:            240,
                  backgroundColor: 'var(--morae-ivory)',
                  border:           '1px solid var(--morae-border)',
                  borderRadius:     'var(--morae-radius-md)',
                  boxShadow:        'var(--morae-shadow-card)',
                  padding:          '12px 14px',
                }}
              >
                <p className="data-label-morae mb-2">Pendientes de revisión</p>
                <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto no-scrollbar">
                  {insumosAlerta.map(i => (
                    <p key={i.id} className="flex items-center gap-2 text-xs" style={{ color: 'var(--morae-espresso)' }}>
                      <span aria-hidden="true">{i.icono || '🍮'}</span>
                      <span className="truncate">{i.nombre}</span>
                    </p>
                  ))}
                </div>
              </div>
            )}
          </button>
        )}
      </div>

      {/* Inversión en bodega */}
      <div
        className="py-2 pl-6 transition-all"
        style={{ borderLeft: '2px solid var(--morae-border)' }}
        onMouseEnter={e => e.currentTarget.style.borderLeftColor = 'var(--morae-terracota)'}
        onMouseLeave={e => e.currentTarget.style.borderLeftColor = 'var(--morae-border)'}
      >
        <p className="data-label-morae mb-1">Inversión en bodega</p>
        <p
          className="font-playfair text-4xl sm:text-5xl"
          style={{ color: 'var(--morae-espresso)' }}
        >
          ${valorTotal.toLocaleString('es-CO', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>
        <p className="mt-2 text-sm" style={{ color: 'var(--morae-text-muted)' }}>
          Valor total estimado
        </p>
      </div>
    </section>
  );
}
/* [END OF MODIFICATION]: KpisAlmacen.jsx — el trigger del popover ahora
   es un <button> real (antes <div>, no enfocable). onFocus/onBlur
   agregados junto a los onMouseEnter/onMouseLeave ya existentes —
   ambos mecanismos activan el mismo estado showAlertPopover, así que
   un usuario de teclado que llega ahí con Tab ve la misma lista que
   alguien con mouse. aria-expanded/aria-controls enlazan el estado con
   el popover real. */