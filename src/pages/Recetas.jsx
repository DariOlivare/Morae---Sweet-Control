/* [FILE]: src/pages/Recetas.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-PAGINACION-RECETARIO: filtro/búsqueda movidos a server-side, agrega PaginacionMorae
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: recetasFiltradas (useMemo con searchTerm/catFiltro
 * sobre el array completo) DESAPARECE — el servidor ya entrega
 * recetas filtradas y paginadas. searchTerm se debounce (300ms) antes
 * de propagarse. totalRecetas/recetasProducibles/costoPromedio ya no
 * se calculan con useMemo local — vienen de useRecetas().metricas.
 * ------------------------------------------------------------
 */
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Search, Sparkles, X } from 'lucide-react';
import {
  useRecetas, useRecetaWizard, useSimulador,
  WizardDrawer, SimularModal,
} from '@/features/recetario';
import { BannerBorradorPendiente } from '@/features/recetario/components/BannerBorradorPendiente';
import { ModalNombrarVariante }    from '@/features/recetario/components/ModalNombrarVariante';
import { KpisRecetario }           from '@/features/recetario/components/KpisRecetario';
import { TabsFiltroRecetario }     from '@/features/recetario/components/TabsFiltroRecetario';
import { GridRecetas }             from '@/features/recetario/components/GridRecetas';
import { PaginacionMorae }         from '@/shared/components/PaginacionMorae';
import { useDebounce }             from '@/shared/hooks/useDebounce';
import { TAMANO_PAGINA_RECETARIO } from '@/features/recetario/constants';
import { useInsumoForm, InsumoDrawer } from '@/features/almacen';
import { ModalInspiracion }        from '@/features/recetario/components/ModalInspiracion';
import { useInspiracionIA }        from '@/features/recetario/hooks/useInspiracionIA';
import { ModalVistaPreviaIdea } from '@/features/recetario/components/ModalVistaPreviaIdea';


const fechaEyebrow = new Date()
  .toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })
  .toUpperCase();

export default function Recetas({ userRole = 'operador' }) {

  const {
    recetas, totalFiltrado, insumos, loading, actionLoading,
    metricas, metricasLoading,
    pagina, setPagina, setBusqueda, categoria, setCategoria,
    cargarDatos, handleEliminar,
  } = useRecetas();

  const {
    isDrawerOpen, wizardEtapa, form, modoEdicion, borrador, actionLoading: wizardLoading,
    hayVarianteDetectada,
    abrirNuevo, abrirEdicion, reanudarBorrador, cerrarDrawer, limpiarBorrador,
    avanzarEtapa, retrocederEtapa,
    handleFormChange, agregarIngrediente, actualizarCantidadIng, eliminarIngrediente,
    handleGuardar, handleCrearVariante, handleImagenUpload: handleImagenUploadWizard,
    sugiriendoIA, sugerenciaPendiente,
    solicitarSugerenciaIA, confirmarSobrescrituraIA, cancelarSobrescrituraIA,
  } = useRecetaWizard({ cargarDatos });

  const {
    modalReceta, cantidadSim, resultadoSim, simLoading, ingredientesBase,
    abrirSimulador, cerrarSimulador, setCantidadSim, handleSimular,
  } = useSimulador();

  const [isNombrarVarianteOpen, setIsNombrarVarianteOpen] = useState(false);

  const handleConfirmarVariante = async (nuevoNombre) => {
    const ok = await handleCrearVariante(nuevoNombre);
    if (ok) setIsNombrarVarianteOpen(false);
  };

  const [isInspiracionOpen, setIsInspiracionOpen] = useState(false);
  const [ideaEnPreview, setIdeaEnPreview]         = useState(null);
  const {
    filtros: filtrosInspiracion, handleFiltroChange: handleFiltroInspiracionChange,
    ideas: ideasInspiracion, generando: generandoIdeas,
    generarIdeas, resetInspiracion,
  } = useInspiracionIA();

  const cerrarInspiracion = () => {
    setIsInspiracionOpen(false);
    setIdeaEnPreview(null);
    resetInspiracion();
  };

  // Abre la vista previa de una idea específica (dispara matching + imagen ahí, no antes)
  const handleVerVistaPrevia = (idea) => setIdeaEnPreview(idea);

  // Exportar: abre el wizard normal, pre-llena metadatos, agrega SOLO
  // los ingredientes que coincidieron con insumos reales del catálogo
  // ya cargado (insumos, de useRecetas) — mismas funciones del wizard
  // ya existentes, sin tocar useRecetaWizard.js.
  const handleExportarIdea = (idea, ingredientesEscalados, cantidadDeseada) => {
    abrirNuevo();
    handleFormChange('nombre', idea.nombre);
    handleFormChange('categoria', idea.categoria);
    handleFormChange('cantidadBase', String(cantidadDeseada));
    handleFormChange('preparacion', idea.preparacion);

    ingredientesEscalados
      .filter(ing => ing.match)
      .forEach(ing => {
        const insumoReal = insumos.find(i => i.id === ing.match.id);
        if (!insumoReal) return; // fail-safe — no debería pasar, pero no rompe el flujo
        agregarIngrediente(insumoReal);
        actualizarCantidadIng(insumoReal.id, String(ing.cantidad_escalada));
      });

    cerrarInspiracion();
  };
  
  // Instancia aislada, solo para creación cruzada desde el wizard (DT-15).
  const {
    form: formInsumoNuevo,
    isFormOpen: isInsumoDrawerOpen,
    typosugerencia: typoInsumoNuevo,
    actionLoading: insumoNuevoLoading,
    sugerenciasFiltradas: sugerenciasInsumoNuevo,
    seleccionarSugerencia: seleccionarSugerenciaInsumoNuevo,
    openCreate: abrirCreacionInsumo,
    closeForm: cerrarCreacionInsumo,
    handleInputChange: handleInputChangeInsumoNuevo,
    handleIconoSelect: handleIconoSelectInsumoNuevo,
    handleSubmit: handleSubmitInsumoNuevo,
    dismissTypo: dismissTypoInsumoNuevo,
    pendienteConfirmacion: pendienteConfirmacionInsumoNuevo,
    setPendienteConfirmacion: setPendienteConfirmacionInsumoNuevo,
  } = useInsumoForm({
    insumos,
    fetchInsumos: cargarDatos,
    userRole,
  });

  const [searchInput, setSearchInput] = useState('');
  const searchDebounced = useDebounce(searchInput, 300);
  useEffect(() => { setBusqueda(searchDebounced); }, [searchDebounced, setBusqueda]);

  const [hoveredTab, setHoveredTab] = useState(null);

  return (
    <div className="min-h-screen">

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="morae-enter px-6 pt-8 pb-6 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="eyebrow-morae mb-1">Colección · {fechaEyebrow}</p>
            <h1
              className="font-playfair text-3xl leading-tight sm:text-4xl"
              style={{ color: 'var(--morae-espresso)' }}
            >
              Recetario Maestro
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--morae-text-muted)', maxWidth: 460 }}>
              Fórmulas base, costos por unidad y simulación de escala.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="relative group flex-1 lg:w-56">
              <Search
                size={14} strokeWidth={1.8}
                className="absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--morae-text-muted)' }}
              />
              <span className="sr-only">Buscar receta</span>
              <input
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                placeholder="Buscar receta..."
                className="input-morae w-full transition-all"
                style={{
                  paddingLeft: 22,
                  paddingRight: searchInput ? 24 : 8
                }}
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 rounded-full opacity-60 hover:opacity-100 transition-opacity"
                  style={{ color: 'var(--morae-text-muted)' }}
                >
                  <X size={12} strokeWidth={2.2} />
                </button>
              )}
            </label>
            <button
              type="button"
              onClick={() => setIsInspiracionOpen(true)}
              className="relative flex items-center gap-2 px-3.5 py-2 rounded text-xs font-medium shrink-0 transition-colors"
              style={{ border: '1px solid var(--morae-border)', color: 'var(--morae-terracota)' }}
            >
              <Sparkles size={14} strokeWidth={1.8} /> Inspiración
            </button>
            <button
              type="button"
              onClick={isDrawerOpen ? cerrarDrawer : abrirNuevo}
              className="btn-morae shrink-0"
            >
              {isDrawerOpen ? 'Cerrar' : 'Nueva receta'}
            </button>
          </div>
        </div>
      </header>

      <BannerBorradorPendiente
        borrador={!isDrawerOpen ? borrador : null}
        onDescartar={limpiarBorrador}
        onContinuar={reanudarBorrador}
      />

      <ModalInspiracion
        isOpen={isInspiracionOpen}
        onClose={cerrarInspiracion}
        filtros={filtrosInspiracion}
        onFiltroChange={handleFiltroInspiracionChange}
        ideas={ideasInspiracion}
        generando={generandoIdeas}
        onGenerar={generarIdeas}
        onVerVistaPrevia={handleVerVistaPrevia}
      />

      <ModalVistaPreviaIdea
        idea={ideaEnPreview}
        onCerrar={() => setIdeaEnPreview(null)}
        onExportar={handleExportarIdea}
      />

      <KpisRecetario
        totalRecetas={metricas?.total_recetas ?? 0}
        recetasProducibles={metricas?.recetas_producibles ?? 0}
        costoPromedio={metricas?.costo_promedio ?? 0}
        loading={metricasLoading}
      />

      <TabsFiltroRecetario
        catFiltro={categoria}
        onSeleccionar={setCategoria}
        hoveredTab={hoveredTab}
        onHoverTab={setHoveredTab}
      />

      <GridRecetas
        loading={loading}
        recetasFiltradas={recetas}
        searchTerm={searchInput}
        catFiltro={categoria}
        userRole={userRole}
        actionLoading={actionLoading}
        onEdit={abrirEdicion}
        onSimular={abrirSimulador}
        onDelete={handleEliminar}
      />

      <PaginacionMorae
        pagina={pagina}
        tamanoPagina={TAMANO_PAGINA_RECETARIO}
        total={totalFiltrado}
        onCambiarPagina={setPagina}
        loading={loading}
      />

      <WizardDrawer
        isOpen={isDrawerOpen}
        wizardEtapa={wizardEtapa}
        form={form}
        modoEdicion={modoEdicion}
        actionLoading={wizardLoading}
        insumos={insumos}
        onClose={cerrarDrawer}
        onAvanzar={avanzarEtapa}
        onRetroceder={retrocederEtapa}
        onFormChange={handleFormChange}
        onAgregarIng={agregarIngrediente}
        onActualizarIng={actualizarCantidadIng}
        onEliminarIng={eliminarIngrediente}
        onGuardar={handleGuardar}
        onImagenUpload={handleImagenUploadWizard}
        sugiriendoIA={sugiriendoIA}
        sugerenciaPendiente={sugerenciaPendiente}
        onSolicitarSugerenciaIA={solicitarSugerenciaIA}
        onConfirmarSobrescrituraIA={confirmarSobrescrituraIA}
        onCancelarSobrescrituraIA={cancelarSobrescrituraIA}
        onAbrirCreacionInsumo={abrirCreacionInsumo}
        hayVarianteDetectada={hayVarianteDetectada}
        onAbrirNombrarVariante={() => setIsNombrarVarianteOpen(true)}
      />

      <ModalNombrarVariante
        isOpen={isNombrarVarianteOpen}
        nombreOriginal={form.nombre}
        loading={wizardLoading}
        onConfirmar={handleConfirmarVariante}
        onCancelar={() => setIsNombrarVarianteOpen(false)}
      />

      <SimularModal
        receta={modalReceta}
        cantidadSim={cantidadSim}
        resultadoSim={resultadoSim}
        simLoading={simLoading}
        ingredientesBase={ingredientesBase}
        onCantidadChange={setCantidadSim}
        onSimular={handleSimular}
        onClose={cerrarSimulador}
      />

      {/* InsumoDrawer flotante — z-[60] sobre WizardDrawer (z-50) */}
      <div className="relative" style={{ zIndex: 60 }}>
        <InsumoDrawer
          isOpen={isInsumoDrawerOpen}
          form={formInsumoNuevo}
          onInputChange={handleInputChangeInsumoNuevo}
          onIconoSelect={handleIconoSelectInsumoNuevo}
          onSubmit={handleSubmitInsumoNuevo}
          onClose={cerrarCreacionInsumo}
          typosugerencia={typoInsumoNuevo}
          onDismissTypo={dismissTypoInsumoNuevo}
          sugerenciasFiltradas={sugerenciasInsumoNuevo}
          onSeleccionarSugerencia={seleccionarSugerenciaInsumoNuevo}
          actionLoading={insumoNuevoLoading}
          pendienteConfirmacion={pendienteConfirmacionInsumoNuevo}
          onCancelarConfirmacion={() => setPendienteConfirmacionInsumoNuevo(false)}
        />
      </div>

    </div>
  );
}

Recetas.propTypes = { userRole: PropTypes.string };
/* [END OF MODIFICATION]: Recetas.jsx — DT-PAGINACION-RECETARIO.
   recetasFiltradas ya no se calcula con useMemo (viene paginado del
   servidor), catFiltro/setCatFiltro locales reemplazados por
   categoria/setCategoria del hook (resetea página al cambiar), KPIs
   alimentados por metricas (RPC global), agrega <PaginacionMorae>.
   hayVarianteDetectada/handleCrearVariante del wizard intactos — sin
   tocar esa lógica en este cambio. */