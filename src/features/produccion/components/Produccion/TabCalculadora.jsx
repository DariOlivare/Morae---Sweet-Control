/* [FILE]: src/features/produccion/components/Produccion/TabCalculadora.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de Produccion.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Tab "Calculadora" extraído de Produccion.jsx tal cual
 *    estaba — mismo grid xl:grid-cols-[1fr_380px], mismo sticky en la
 *    columna derecha, mismo preview de lotes activos fuera del grid.
 *    Recibe todo por props explícitas (calculadora, lotes ya filtrados,
 *    callbacks de modales) — sin pasar objetos completos de hooks como
 *    prop única, para mantener trazabilidad de qué usa este tab.
 * ------------------------------------------------------------
 */
import SelectorReceta      from '../Calculadora/SelectorReceta';
import SelectorCantidad    from '../Calculadora/SelectorCantidad';
import PanelPrecioVenta    from '../Calculadora/PanelPrecioVenta';
import DesgloseInsumos     from '../Calculadora/DesgloseInsumos';
import ResumenCostos       from '../Calculadora/ResumenCostos';
import TablaHistorialLotes from './TablaHistorialLotes';

export default function TabCalculadora({
  calculadora,
  lotesActivos,
  cargandoLotes,
  onVerHistorialCompleto,
  onAbrirSimulacion,
  onAbrirConfirmacion,
}) {
  return (
    <section className="px-6 pb-20 sm:px-10 lg:px-14">
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 items-start min-w-0">

        <div className="flex flex-col gap-5 min-w-0">
          <SelectorReceta
            recetas={calculadora.recetas}
            recetaSeleccionada={calculadora.form.receta}
            cargando={calculadora.cargandoRecetas}
            stockInfo={calculadora.stockInfo}
            onSeleccionar={calculadora.seleccionarReceta}
          />
          {calculadora.form.receta && (
            <>
              <SelectorCantidad
                unidades={calculadora.form.unidades}
                porcionesBase={calculadora.form.receta.cantidad_base}
                onChange={calculadora.actualizarUnidades}
                stockInfo={calculadora.stockInfo}
              />
              <PanelPrecioVenta
                modo={calculadora.form.modo}
                margen={calculadora.form.margenPorcentaje}
                precioExacto={calculadora.form.precioExacto}
                costoUnitario={calculadora.costoInfo[0]?.costo_por_unidad ?? 0}
                precioCalculado={calculadora.precioUnitario}
                onChange={(campo, valor) => calculadora.setForm(f => ({ ...f, [campo]: valor }))}
                onModoChange={calculadora.cambiarModo}
              />
              <DesgloseInsumos costoInfo={calculadora.costoInfo} cargando={calculadora.cargandoCalculo} />
            </>
          )}
        </div>

        <div className="xl:sticky xl:top-6 min-w-0">
          <ResumenCostos
            receta={calculadora.form.receta}
            costoInfo={calculadora.costoInfo}
            precioUnitario={calculadora.precioUnitario}
            unidades={calculadora.form.unidades}
            margen={calculadora.form.margenPorcentaje}
            stockAlcanza={calculadora.stockAlcanza}
            cargando={calculadora.cargandoCalculo}
            onSimular={onAbrirSimulacion}
            onRegistrar={onAbrirConfirmacion}
            onImprimir={() => {/* pendiente de definir alcance — ver REQUEST_FOR_FRONTEND.txt */}}
          />
        </div>
      </div>

      {/* Preview de lotes activos — FUERA del grid, ancho completo de la página */}
      <div className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="eyebrow-morae mb-1">En vitrina</p>
            <h2 className="font-serif text-2xl" style={{ color: 'var(--morae-espresso)' }}>Lotes activos</h2>
          </div>
          <button
            type="button"
            onClick={onVerHistorialCompleto}
            className="text-sm font-medium flex items-center gap-1 transition-colors"
            style={{ color: 'var(--morae-terracota)' }}
          >
            Ver historial completo ↗
          </button>
        </div>
        <TablaHistorialLotes lotes={lotesActivos.slice(0, 5)} cargando={cargandoLotes} />
      </div>
    </section>
  );
}
/* [END OF MODIFICATION]: TabCalculadora.jsx — extraído sin cambios de
   lógica ni de props internas; onSimular/onRegistrar/onVerHistorialCompleto
   ahora llegan como callbacks desde el orquestador en vez de setState local. */
