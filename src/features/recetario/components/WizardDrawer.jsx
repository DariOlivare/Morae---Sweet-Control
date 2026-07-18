/* [FILE]: src/features/recetario/components/WizardDrawer.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — implementa DT-VARIANTE-RECETA-INCOMPLETA en el footer y cuerpo del drawer
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: DT-VARIANTE-RECETA-INCOMPLETA — en modo edición,
 *    EtapaIngredientes ahora SÍ se renderiza (antes bloqueada por
 *    `!modoEdicion`), como sección adicional bajo EtapaInformacion.
 *    El footer cambia "Guardar cambios" por "Crear nueva variante →"
 *    cuando `hayVarianteDetectada` es true — banner explicativo arriba
 *    del botón para que el usuario entienda que la original no se toca.
 * ------------------------------------------------------------
 */
import { X } from 'lucide-react';
import { EtapaInformacion }  from './EtapaInformacion';
import { EtapaIngredientes } from './EtapaIngredientes';
import { EtapaPreparacion }  from './EtapaPreparacion';
import { EtapaConfirmacion } from './EtapaConfirmacion';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';
import { ModalConfirmacion } from '@/shared/components/ModalConfirmacion';

const ETAPAS_LABELS = ['Información', 'Ingredientes', 'Preparación', 'Confirmar'];

export function WizardDrawer({
  isOpen, wizardEtapa, form, modoEdicion, actionLoading, insumos,
  onClose, onAvanzar, onRetroceder,
  onFormChange, onAgregarIng, onActualizarIng, onEliminarIng, onGuardar,
  onImagenUpload,
  sugiriendoIA, sugerenciaPendiente,
  onSolicitarSugerenciaIA, onConfirmarSobrescrituraIA, onCancelarSobrescrituraIA,
  onAbrirCreacionInsumo,
  hayVarianteDetectada,
  onAbrirNombrarVariante,
}) {
  const { containerRef, titleId } = useModalAccesible(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <>
    <div className="fixed inset-0 z-50 flex">

      {/* Overlay */}
      <div
        className="flex-1 backdrop-blur-sm"
        style={{ backgroundColor: 'rgba(42,27,20,0.25)' }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="morae-slide-right w-full max-w-lg flex flex-col border-l"
        style={{
          backgroundColor: 'var(--morae-champagne)',
          borderColor:     'var(--morae-border-soft)',
          boxShadow:        'var(--morae-shadow-drawer)',
        }}
      >

        {/* Header */}
        <div
          className="flex justify-between items-center px-6 py-5 border-b shrink-0"
          style={{ borderColor: 'var(--morae-border-soft)' }}
        >
          <div>
            <p className="eyebrow-morae mb-1">
              {modoEdicion ? 'Editar ficha' : `Etapa ${wizardEtapa} de 4`}
            </p>
            <h3 id={titleId} className="font-serif text-2xl leading-tight" style={{ color: 'var(--morae-espresso)' }}>
              {modoEdicion ? 'Editar Receta' : 'Nueva Receta'}
            </h3>
          </div>
          <button type="button" onClick={onClose} className="btn-morae-ghost p-2 shrink-0" aria-label="Cerrar">
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* Stepper — solo en creación */}
        {!modoEdicion && (
          <div className="px-6 py-4 border-b shrink-0" style={{ borderColor: 'var(--morae-border-soft)' }}>
            <div className="flex items-center gap-0">
              {ETAPAS_LABELS.map((label, idx) => {
                const num        = idx + 1;
                const activa     = num === wizardEtapa;
                const completada = num < wizardEtapa;
                return (
                  <div key={num} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center gap-1.5">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                        style={{
                          backgroundColor: completada ? '#10B981' : activa ? 'var(--morae-vino)' : 'var(--morae-border)',
                          color:           completada || activa ? 'white' : 'var(--morae-text-muted)',
                          boxShadow:       activa ? 'var(--morae-shadow-btn)' : 'none',
                        }}
                      >
                        {completada ? '✓' : num}
                      </div>
                      <span
                        className="text-[9px] font-medium whitespace-nowrap uppercase tracking-wider"
                        style={{ color: activa ? 'var(--morae-espresso)' : 'var(--morae-text-muted)' }}
                      >
                        {label}
                      </span>
                    </div>
                    {idx < 3 && (
                      <div
                        className="flex-1 h-px mx-1 mb-4 transition-colors duration-300"
                        style={{ backgroundColor: completada ? '#6EE7B7' : 'var(--morae-border)' }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cuerpo scrollable — delega a la etapa activa */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-6 py-6">
          {(wizardEtapa === 1 || modoEdicion) && (
            <EtapaInformacion
              form={form}
              modoEdicion={modoEdicion}
              actionLoading={actionLoading}
              onFormChange={onFormChange}
              onImagenUpload={onImagenUpload}
              sugiriendoIA={sugiriendoIA}
              onSolicitarSugerenciaIA={onSolicitarSugerenciaIA}
            />
          )}

          {wizardEtapa === 2 && !modoEdicion && (
            <EtapaIngredientes
              form={form}
              insumos={insumos}
              onAgregarIng={onAgregarIng}
              onActualizarIng={onActualizarIng}
              onEliminarIng={onEliminarIng}
              onAbrirCreacionInsumo={onAbrirCreacionInsumo}
            />
          )}

          {wizardEtapa === 3 && !modoEdicion && (
            <EtapaPreparacion
              form={form}
              onFormChange={onFormChange}
              sugiriendoIA={sugiriendoIA}
              onSolicitarSugerenciaIA={onSolicitarSugerenciaIA}
            />
          )}

          {wizardEtapa === 4 && !modoEdicion && (
            <EtapaConfirmacion form={form} insumos={insumos} />
          )}

          {/* DT-VARIANTE-RECETA-INCOMPLETA — sección de ingredientes
              editables en modo edición. Editar aquí NUNCA sobrescribe
              la receta original: solo habilita "Crear nueva variante". */}
          {modoEdicion && (
            <div className="mt-8 pt-6" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
              <p className="eyebrow-morae mb-1">Ingredientes</p>
              <p className="text-xs mb-4" style={{ color: 'var(--morae-text-muted)' }}>
                Editar esta lista no modifica la receta original — creará una variante nueva e independiente.
              </p>
              <EtapaIngredientes
                form={form}
                insumos={insumos}
                onAgregarIng={onAgregarIng}
                onActualizarIng={onActualizarIng}
                onEliminarIng={onEliminarIng}
                onAbrirCreacionInsumo={onAbrirCreacionInsumo}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="px-6 py-4 border-t shrink-0"
          style={{ borderColor: 'var(--morae-border-soft)', backgroundColor: 'var(--morae-ivory)' }}
        >
          {modoEdicion ? (
            <div>
              {hayVarianteDetectada && (
                <div
                  className="mb-3 p-3 rounded-md text-xs"
                  style={{
                    backgroundColor: 'var(--morae-warning-bg)',
                    border:          '1px solid var(--morae-warning-border)',
                    color:           'var(--morae-warning-text)',
                  }}
                >
                  Detectamos cambios en los ingredientes. La receta original se conservará intacta — se creará una ficha nueva.
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="btn-morae-ghost">Cancelar</button>
                {hayVarianteDetectada ? (
                  <button
                    type="button" disabled={actionLoading}
                    onClick={onAbrirNombrarVariante}
                    className="btn-morae"
                    style={{ backgroundColor: 'var(--morae-vino)' }}
                  >
                    Crear nueva variante →
                  </button>
                ) : (
                  <button type="button" disabled={actionLoading} onClick={() => onGuardar(false)} className="btn-morae">
                    {actionLoading ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex justify-between gap-2">
              <div>
                {wizardEtapa > 1 && (
                  <button type="button" onClick={onRetroceder} className="btn-morae-ghost">← Atrás</button>
                )}
              </div>
              <div className="flex gap-2">
                {wizardEtapa < 4 && (
                  <button
                    type="button" onClick={() => onGuardar(true)}
                    className="text-xs font-medium px-4 py-2 rounded transition-colors"
                    style={{ border: '1px solid var(--morae-border)', color: 'var(--morae-terracota)' }}
                  >
                    Guardar borrador
                  </button>
                )}
                {wizardEtapa < 4 ? (
                  <button type="button" onClick={onAvanzar} className="btn-morae">Continuar →</button>
                ) : (
                  <button type="button" disabled={actionLoading} onClick={() => onGuardar(false)} className="btn-morae">
                    {actionLoading ? 'Guardando...' : '✓ Guardar receta'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>

    <ModalConfirmacion
      isOpen={!!sugerenciaPendiente}
      titulo="¿Reemplazar la preparación actual?"
      mensaje="Ya hay pasos de preparación escritos. Si continúas, la sugerencia de IA reemplazará todo el texto actual — esta acción no se puede deshacer desde aquí."
      labelConfirmar="Sí, reemplazar"
      variante="danger"
      onConfirmar={onConfirmarSobrescrituraIA}
      onCancelar={onCancelarSobrescrituraIA}
    />
    </>
  );
}
/* [END OF MODIFICATION]: WizardDrawer.jsx — DT-VARIANTE-RECETA-INCOMPLETA.
   EtapaIngredientes ahora visible en edición (sección adicional, banner
   explicativo). Footer condicional: "Guardar cambios" vs "Crear nueva
   variante →" según hayVarianteDetectada. Modo creación intacto, sin
   cambios de comportamiento. */