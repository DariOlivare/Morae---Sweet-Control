/* [FILE]: src/features/almacen/components/InsumoDrawer.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-MODULARIZACIÓN resuelta: split en 5 componentes + orquestador
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Refactor estructural — InsumoDrawer.jsx pasó de 383
 *    líneas a este orquestador delgado. Header, estructura del <form> y
 *    footer siguen aquí; los 5 bloques internos (banners, cinta de
 *    íconos, campos base, bloque financiero) viven en sus propios
 *    archivos bajo features/almacen/components/. Cero cambios de
 *    comportamiento — refactor puro de organización de archivos.
 *
 *    CintaIconos.jsx quedó diseñado genérico (parametrizable por array
 *    de íconos + scrollStep) para una futura unificación con la cinta
 *    equivalente de WizardDrawer.jsx (recetario) — esa unificación NO
 *    se aplica aquí, es cross-feature y requiere su propia confirmación.
 * ------------------------------------------------------------
 */
import { X } from 'lucide-react';
import { BannerAntiTypo }         from './BannerAntiTypo';
import { BannerCategoriaWarning } from './BannerCategoriaWarning';
import { CintaIconos }            from './CintaIconos';
import { CamposBaseInsumo }       from './CamposBaseInsumo';
import { BloqueCantidadCosto }    from './BloqueCantidadCosto';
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
  actionLoading,
}) {
  if (!isOpen) return null;

  // Barra de completitud
  const filled = [
    form.nombre.trim().length >= 3,
    form.cantidad_comprada && parseFloat(form.cantidad_comprada) > 0,
    form.costo_total && parseFloat(form.costo_total) > 0,
  ].filter(Boolean).length;
  const completitud = Math.round((filled / 3) * 100);

  const modoEdicion = !!form.id;

  return (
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
        className="morae-slide-right w-full max-w-md flex flex-col border-l"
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
          className="flex-1 overflow-y-auto no-scrollbar px-6 py-6 space-y-6"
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
          />

          <BloqueCantidadCosto
            form={form}
            onInputChange={onInputChange}
            modoEdicion={modoEdicion}
            completitud={completitud}
          />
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
    </div>
  );
}
/* [END OF MODIFICATION]: InsumoDrawer.jsx v2 — DT-MODULARIZACIÓN resuelta.
   383 → ~120 líneas. Lógica de useInsumoForm intacta (este componente
   sigue siendo puramente visual, recibe todo por props). Sin cambios de
   comportamiento ni de contrato de props hacia Insumos.jsx. */
