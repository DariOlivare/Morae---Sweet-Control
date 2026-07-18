/* [FILE]: src/features/almacen/components/ImagenInsumoCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoCard.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module almacen/components/ImagenInsumoCard
 * @description Bloque de imagen/placeholder + badges de estado
 * (Agotado/Revisar) de InsumoCard. Internaliza `imgError` — antes
 * vivía en InsumoCardBase pero solo este bloque lo consumía. Mismo
 * criterio ya aplicado en ImagenInsumoUploader.jsx (InsumoDrawer) y
 * EtapaInformacion.jsx (WizardDrawer): el estado de imagen vive donde
 * se usa, no en el padre.
 *
 * @param {object}  props
 * @param {object}  props.insumo
 * @param {boolean} props.alerta
 * @param {boolean} props.agotado
 */
import { useState } from 'react';

export function ImagenInsumoCard({ insumo, alerta, agotado }) {
  const [imgError, setImgError] = useState(false);
  const tieneImagen = insumo.imagen_url && !imgError;

  return (
    <div className="relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
      {tieneImagen ? (
        <img
          src={insumo.imagen_url}
          alt={insumo.nombre}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500
                     group-hover:scale-[1.025] group-hover:saturate-[1.06]"
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center"
          style={{
            background: alerta
              ? 'linear-gradient(135deg, #FEF3C7 0%, var(--morae-champagne) 100%)'
              : 'linear-gradient(135deg, var(--morae-secondary) 0%, var(--morae-champagne) 100%)',
          }}
        >
          <span
            className="text-5xl transition-transform duration-300 group-hover:scale-110"
            style={{ opacity: 0.65 }}
          >
            {insumo.icono || '🍮'}
          </span>
        </div>
      )}

      {/* Overlay hover sutil */}
      <div
        className="absolute inset-0 transition-colors duration-300 group-hover:bg-foreground/5"
        style={{ backgroundColor: 'transparent' }}
      />

      {/* Badges de estado — apilados: Agotado (crítico) sobre Revisar (aviso) */}
      {(agotado || alerta) && (
        <div className="absolute left-3 top-3 flex flex-col gap-1 items-start">
          {agotado && (
            <span
              className="text-xs px-2.5 py-1 rounded-full font-semibold uppercase tracking-wide"
              style={{
                backgroundColor: 'var(--morae-error-bg)',
                color:           'var(--morae-error-text)',
                border:          '1px solid var(--morae-error-border)',
              }}
            >
              Agotado
            </span>
          )}
          {alerta && (
            <span className="badge-morae-alert">
              Revisar
            </span>
          )}
        </div>
      )}
    </div>
  );
}
/* [END OF MODIFICATION]: ImagenInsumoCard.jsx — extraído sin cambios
   de comportamiento. imgError internalizado, mismo criterio ya
   aplicado en otros uploaders/etapas de esta sesión. */