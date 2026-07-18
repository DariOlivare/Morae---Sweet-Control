/* [FILE]: src/features/almacen/components/InsumoDrawer.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-MODULARIZACIÓN 2ª ronda + useModalAccesible (Fase 2 WCAG)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Segunda ronda de extracción sobre este archivo
 * (la primera ya sacó BannerAntiTypo/BannerCategoriaWarning/
 * CintaIconos/CamposBaseInsumo/BloqueCantidadCosto). Ahora sale el
 * bloque de imagen (ImagenInsumoUploader.jsx, con su propio cropSrc
 * y ModalRecortarImagen) y el cálculo de completitud
 * (calcularCompletitudInsumo, función pura testeada). El
 * modoEdicion sigue determinando si se muestra el uploader —
 * misma condición exacta que antes ({modoEdicion && (...)}).
 * * ♿ ACCESIBILIDAD (WCAG): Integra useModalAccesible para gestionar 
 * foco y roles ARIA. Patrón de referencia consistente con WizardDrawer.jsx.
 * ------------------------------------------------------------
 */
import { X } from 'lucide-react';
import { BannerAntiTypo }          from './BannerAntiTypo';
import { BannerCategoriaWarning }  from './BannerCategoriaWarning';
import { CintaIconos }             from './CintaIconos';
import { CamposBaseInsumo }        from './CamposBaseInsumo';
import { BloqueCantidadCosto }     from './BloqueCantidadCosto';
import { ImagenInsumoUploader }    from './ImagenInsumoUploader';
import { ModalConfirmacion }       from '@/shared/components/ModalConfirmacion';
import { useEffect }               from 'react';
import { useModalAccesible }       from '@/shared/hooks/useModalAccesible';
import { calcularCompletitudInsumo } from '../utils/completitudInsumo';
import {
  ICONOS_CINTA,
  ICONO_CATEGORIA_MAP,
  CATEGORIAS,
  UNIDADES_MEDIDA,
} from '../constants';

export function InsumoDrawer({
  isOpen,
  form,
  onInputChange,
  onIconoSelect,
  onSubmit,
  onClose,
  typoSugerencia,
  onDismissTypo,
  sugerenciasFiltradas = [],
  onSeleccionarSugerencia,
  actionLoading,
  puedeEditarFinancieros = false,
  pendienteConfirmacion = false,
  onCancelarConfirmacion,
  onImagenUpload,
  puedeCorregirCosto = false,
  onAbrirCorreccionCosto,
}) {
  const { containerRef, titleId } = useModalAccesible(isOpen, onClose);

  // Bloquea el scroll del body mientras el drawer está abierto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const completitud = calcularCompletitudInsumo(form);
  const modoEdicion  = !!form.id;

  return (
    <div className="fixed inset-0 z-50 flex">

      {/* Overlay */}
      <div
        className="flex-1 backdrop-blur-sm overflow-hidden"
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
        className="morae-slide-right w-full max-w-md flex flex-col border-l h-screen"
        style={{
          backgroundColor: 'var(--morae-champagne)',
          borderColor:     'var(--morae-border-soft)',
          boxShadow:       'var(--morae-shadow-drawer)',
        }}
      >

        {/* ── Header ───────────────────────────────────────── */}
        <div
          className="flex items-center justify-between px-6 py-5 border-b shrink-0"
          style={{ borderColor: 'var(--morae-border-soft)' }}
        >
          <div>
            <p className="eyebrow-morae mb-1">
              {modoEdicion ? 'Editar ficha' : 'Nuevo insumo'}
            </p>
            <h2
              id={titleId}
              className="font-serif text-2xl leading-tight"
              style={{ color: 'var(--morae-espresso)' }}
            >
              {modoEdicion ? form.nombre || 'Insumo' : 'Registrar insumo'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-morae-ghost p-2 shrink-0"
            aria-label="Cerrar"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* ── Cuerpo scrollable ─────────────────────────────── */}
        <form
          onSubmit={onSubmit}
          className="flex-1 min-h-0 overflow-y-auto px-6 py-6 space-y-6"
        >
          <BannerAntiTypo
            typoSugerencia={typoSugerencia}
            onDismiss={onDismissTypo}
          />

          <BannerCategoriaWarning
            _categoriaWarning={form._categoriaWarning}
            icono={form.icono}
            categoria={form.categoria}
            categoriaSugerida={ICONO_CATEGORIA_MAP[form.icono]}
            onCorregir={() =>
              onInputChange({
                target: { name: 'categoria', value: ICONO_CATEGORIA_MAP[form.icono] },
              })
            }
          />

          <CintaIconos
            iconos={ICONOS_CINTA}
            seleccionado={form.icono}
            onSeleccionar={onIconoSelect}
            scrollStep={120}
          />

          <CamposBaseInsumo
            form={form}
            onInputChange={onInputChange}
            categorias={CATEGORIAS}
            unidadesMedida={UNIDADES_MEDIDA}
            sugerenciasFiltradas={sugerenciasFiltradas}
            onSeleccionarSugerencia={onSeleccionarSugerencia}
          />

          <BloqueCantidadCosto
            form={form}
            onInputChange={onInputChange}
            modoEdicion={modoEdicion}
            completitud={completitud}
            puedeEditarFinancieros={puedeEditarFinancieros}
            puedeCorregirCosto={puedeCorregirCosto}
            onAbrirCorreccionCosto={onAbrirCorreccionCosto}
          />

          {modoEdicion && (
            <ImagenInsumoUploader
              form={form}
              actionLoading={actionLoading}
              onImagenUpload={onImagenUpload}
            />
          )}

        </form>

        {/* ── Footer ───────────────────────────────────────── */}
        <div
          className="flex items-center justify-end gap-3 px-6 py-4 border-t shrink-0"
          style={{ borderColor: 'var(--morae-border-soft)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="btn-morae-ghost"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="insumo-drawer-form"
            disabled={actionLoading}
            onClick={onSubmit}
            className="btn-morae"
          >
            {actionLoading ? 'Guardando...' : modoEdicion ? 'Guardar cambios' : 'Registrar insumo'}
          </button>
        </div>

      </div>

      {/* Modal de confirmación — solo se activa en creación */}
      {(() => {
        const costoUnitario =
          form.cantidad_comprada && form.costo_total &&
          parseFloat(form.cantidad_comprada) > 0
            ? parseFloat(form.costo_total) / parseFloat(form.cantidad_comprada)
            : 0;
        return (
          <ModalConfirmacion
            isOpen={pendienteConfirmacion}
            titulo="¿Confirmar registro del insumo?"
            mensaje={`${form.nombre} · ${parseFloat(form.cantidad_comprada || 0).toLocaleString('es-CO')} ${form.unidad_medida} · $${parseFloat(form.costo_total || 0).toLocaleString('es-CO')} total · Costo unitario: $${costoUnitario.toLocaleString('es-CO', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}/${form.unidad_medida}. Verifica que los datos sean correctos.`}
            labelConfirmar="Sí, registrar"
            variante="default"
            loading={actionLoading}
            onConfirmar={onSubmit}
            onCancelar={onCancelarConfirmacion}
          />
        );
      })()}
    </div>
  );
}
/* [END OF MODIFICATION]: InsumoDrawer.jsx — integra useModalAccesible.
   Convive sin conflicto con el bloqueo de scroll del body ya existente
   (ambos useEffect corren en paralelo, sin dependencias cruzadas).
   Patrón de referencia: WizardDrawer.jsx sigue exactamente esta misma
   forma (ref+role+aria-modal+aria-labelledby en el panel, id en el h2
   de título). */