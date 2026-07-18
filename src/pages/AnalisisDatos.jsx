/* [FILE]: src/pages/AnalisisDatos.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — cierre de backlog UX #1 (wiring) y #4 (botón refresh)
*/
import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  useAnalisisEjecutivo, useInsightIA,
  SelectorRangoFechas, FiltroCategoria, SelectorVistaGrafico,
  KpisFinancieros, GraficoTendencia, MixCategoria,
  TopRecetasCard, AlertasInventarioCard,
  ExportarAnalisisButton, InsightIA,
  VISTA_GRAFICO_DEFAULT,
} from '@/features/analisis';

const fechaEyebrow = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }).toUpperCase();

export default function AnalisisDatos() {
  const {
    preset, setPreset, customFechas, setCustomFechas,
    categoria, setCategoria,
    desde, hasta,
    datos, loading, recargar,
  } = useAnalisisEjecutivo();

  const { insight, generando, solicitarInsight, limpiarInsight } = useInsightIA();
  const [vistaGrafico, setVistaGrafico] = useState(VISTA_GRAFICO_DEFAULT);

  const fmt = (n) => `$${Number(n).toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  const rangoTexto = `${desde} a ${hasta}`;

  return (
    <div className="min-h-screen">
      <header className="morae-enter px-6 pt-8 pb-6 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow-morae mb-1">Análisis · {fechaEyebrow}</p>
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl" style={{ color: 'var(--morae-espresso)' }}>
                Vista Ejecutiva
              </h1>
              <p className="text-sm mb-3" style={{ color: 'var(--morae-text-muted)', maxWidth: 460 }}>
                Ventas, producción e inventario combinados en un solo lugar.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={recargar}
                disabled={loading}
                title="Actualizar datos"
                aria-label="Actualizar datos"
                className="btn-morae-ghost flex items-center gap-1.5 text-xs disabled:opacity-40"
                style={{ border: '1px solid var(--morae-border)' }}
              >
                <RefreshCw size={13} strokeWidth={1.8} className={loading ? 'animate-spin' : ''} />
                <span className="hidden sm:inline">Actualizar</span>
              </button>
              <ExportarAnalisisButton datos={datos} rangoTexto={rangoTexto} />
            </div>
          </div>

          <SelectorRangoFechas
            preset={preset} onPresetChange={setPreset}
            customFechas={customFechas} onCustomChange={setCustomFechas}
          />
          <FiltroCategoria categoria={categoria} onCategoriaChange={setCategoria} />

          <InsightIA
            insight={insight}
            generando={generando}
            disabled={loading}
            onSolicitar={() => solicitarInsight(datos, rangoTexto)}
            onLimpiar={limpiarInsight}
          />
        </div>
      </header>

      <section className="px-6 pb-8 sm:px-10 lg:px-14 morae-enter morae-enter-delay-1">
        <KpisFinancieros financiero={datos?.financiero} financieroPrevio={datos?.financiero_previo} loading={loading} />
      </section>

      <section className="px-6 pb-8 sm:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="card-morae p-5 morae-enter morae-enter-delay-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>
              Ingresos y unidades producidas
            </h2>
            <SelectorVistaGrafico vista={vistaGrafico} onVistaChange={setVistaGrafico} />
          </div>
          <GraficoTendencia
            tendencia={datos?.tendencia}
            tendenciaPrevio={datos?.tendencia_previo}
            vista={vistaGrafico}
            loading={loading}
          />
        </div>
        <MixCategoria
          mix={datos?.mix_categoria}
          categoriaActiva={categoria}
          onSeleccionarCategoria={setCategoria}
          loading={loading}
        />
      </section>

      <section className="px-6 pb-8 sm:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-2 gap-6 morae-enter morae-enter-delay-3">
        <TopRecetasCard
          titulo="Top recetas más rentables"
          items={datos?.top_recetas_rentables}
          loading={loading}
          formatoValor={(item) => fmt(item.ganancia_total)}
        />
        <TopRecetasCard
          titulo="Top recetas más producidas"
          items={datos?.top_recetas_producidas}
          loading={loading}
          formatoValor={(item) => `${item.unidades_total} u.`}
        />
      </section>

      <section className="px-6 pb-20 sm:px-10 lg:px-14 morae-enter morae-enter-delay-3">
        <AlertasInventarioCard alertas={datos?.alertas_inventario} loading={loading} />
      </section>
    </div>
  );
}
/* [END OF MODIFICATION]: agrega botón "Actualizar" (recargar, con
   icono girando durante loading) junto a Exportar, y wirea
   onSeleccionarCategoria={setCategoria} en MixCategoria — clic en una
   categoría filtra TODO el dashboard (mismo estado `categoria` que ya
   usa FiltroCategoria), consistente con la decisión arquitectónica ya
   tomada de que el filtro de categoría aplica global. */