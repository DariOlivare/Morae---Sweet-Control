/* [FILE]: src/pages/Insumos.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-PAGINACION-ALMACEN: filtro/búsqueda movidos a server-side, agrega PaginacionMorae
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: El useMemo de filteredInsumos (búsqueda + categoría
 * + tieneAlerta/estaAgotado) DESAPARECE — ahora el servidor ya entrega
 * insumos filtrados y paginados, con alerta/agotado como campos por
 * fila. searchTerm se debounce (300ms) antes de propagarse al hook,
 * para no disparar una RPC por cada tecla. Los KPIs (totalInsumos,
 * valorTotal, totalAlertas, totalAgotados) ahora vienen de
 * useInsumos().metricas, no de reduce()/filter() sobre el array local.
 * ------------------------------------------------------------
 */
import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { PackagePlus, Search, X } from 'lucide-react';
import { supabase } from '../backend/supabaseClient';
import { ModalNuevaCompra } from '@/features/almacen/components/ModalNuevaCompra';
import { KpisAlmacen }       from '@/features/almacen/components/KpisAlmacen';
import { TabsFiltroAlmacen } from '@/features/almacen/components/TabsFiltroAlmacen';
import { ModalCorreccionCosto } from '@/features/almacen/components/ModalCorreccionCosto';
import { ROLES_CORRIGEN_COSTO, TAMANO_PAGINA_ALMACEN } from '@/features/almacen/constants';
import { GridInsumos }       from '@/features/almacen/components/GridInsumos';
import { PaginacionMorae }   from '@/shared/components/PaginacionMorae';
import { useDebounce }       from '@/shared/hooks/useDebounce';
import {
  useInsumos,
  useInsumoForm,
  InsumoDrawer,
  HistorialModal,
  RevisionModal,
  DIAS_ALERTA_INACTIVIDAD,
} from '@/features/almacen';

const fechaEyebrow = new Date()
  .toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })
  .toUpperCase();

export default function Insumos({ userRole = 'operador' }) {

  // ── DATOS, PAGINACIÓN Y CRUD ─────────────────────────────────
  const {
    insumos, totalFiltrado, loading, actionLoading,
    metricas, metricasLoading,
    pagina, setPagina, setBusqueda, categoria, setCategoria,
    fetchInsumos, handleSoftDelete, handleMarcarRevision, handleNuevaCompra, handleImagenUploadInsumo,
    handleCorregirCosto,
  } = useInsumos();

  // ── FORMULARIO ──────────────────────────────────────────────
  // NOTA: useInsumoForm necesita `insumos` para anti-typo/búsqueda en
  // vivo (detectarTypoInsumo/filtrarInsumosSimilares) — ahora solo
  // recibe la PÁGINA actual, no el catálogo completo. Es una limitación
  // aceptada de la paginación: el anti-typo ya no detecta duplicados
  // fuera de la página visible. [HEURÍSTICA — decisión de producto
  // pendiente: si esto molesta en la práctica, la solución es una RPC
  // dedicada `buscar_insumos_similares(nombre)` en vez de comparar
  // contra el array en memoria. No se implementa aquí porque excede el
  // alcance de "paginación" — es una feature aparte.]
  const {
    form, isFormOpen, typoSugerencia, actionLoading: formLoading,
    puedeEditarFinancieros,
    sugerenciasFiltradas, seleccionarSugerencia,
    openCreate, openEdit, closeForm,
    handleInputChange, handleIconoSelect, handleSubmit, dismissTypo,
    pendienteConfirmacion, setPendienteConfirmacion,
    marcarImagenActualizada,
  } = useInsumoForm({ insumos, fetchInsumos, userRole });

  // ── HISTORIAL ───────────────────────────────────────────────
  const [historialData,     setHistorialData]     = useState([]);
  const [isHistorialOpen,   setIsHistorialOpen]   = useState(false);
  const [selectedInsumoName, setSelectedInsumoName] = useState('');

  const fetchHistorialInsumo = useCallback(async (insumoId, nombre) => {
    setHistorialData([]);
    setSelectedInsumoName(nombre);
    setIsHistorialOpen(true);
    try {
      const { data, error } = await supabase
        .from('insumos_historial')
        .select('id,insumo_id,nombre_insumo,accion_realizada,cantidad_historica,costo_historico,created_at')
        .eq('insumo_id', insumoId)
        .neq('accion_realizada', 'MUTACION')
        .order('id', { ascending: false });
      if (error) throw error;
      setHistorialData(data || []);
    } catch (err) {
      setHistorialData([{ _error: err.message }]);
    }
  }, []);

  const closeHistorial = useCallback(() => {
    setIsHistorialOpen(false);
    setHistorialData([]);
  }, []);

  // ── REVISIÓN ────────────────────────────────────────────────
  const [isRevisionOpen, setIsRevisionOpen] = useState(false);
  const [insumoRevision, setInsumoRevision] = useState(null);

  const openRevision  = useCallback((insumo) => {
    setInsumoRevision(insumo);
    setIsRevisionOpen(true);
  }, []);

  const closeRevision = useCallback(() => {
    setIsRevisionOpen(false);
    setInsumoRevision(null);
  }, []);

  const handleAccionRevision = useCallback((accion) => {
    handleMarcarRevision(accion, insumoRevision, (ins) => {
      closeRevision();
      openEdit(ins);
    });
    if (accion !== 'editar') closeRevision();
  }, [handleMarcarRevision, insumoRevision, closeRevision, openEdit]);

  // ── NUEVA COMPRA / CORRECCIÓN DE COSTO ───────────────────────
  const [isNuevaCompraOpen,  setIsNuevaCompraOpen]  = useState(false);
  const [insumoParaCompra,   setInsumoParaCompra]   = useState(null);
  const [isCorreccionOpen, setIsCorreccionOpen] = useState(false);
  const [insumoParaCorregir, setInsumoParaCorregir] = useState(null);

  const puedeCorregirCosto = ROLES_CORRIGEN_COSTO.includes(userRole);

  const openCorreccionCosto = useCallback((insumo) => {
    setInsumoParaCorregir(insumo);
    setIsCorreccionOpen(true);
  }, []);

  const closeCorreccionCosto = useCallback(() => {
    setIsCorreccionOpen(false);
    setInsumoParaCorregir(null);
  }, []);

  const handleConfirmarCorreccion = useCallback(async (payload) => {
    const exito = await handleCorregirCosto(insumoParaCorregir, payload);
    if (exito) closeCorreccionCosto();
  }, [handleCorregirCosto, insumoParaCorregir, closeCorreccionCosto]);

  const openNuevaCompra = useCallback((insumo) => {
    setInsumoParaCompra(insumo);
    setIsNuevaCompraOpen(true);
  }, []);

  const closeNuevaCompra = useCallback(() => {
    setIsNuevaCompraOpen(false);
    setInsumoParaCompra(null);
  }, []);

  const handleConfirmarCompra = useCallback(async (payload) => {
    await handleNuevaCompra(insumoParaCompra, payload);
    closeNuevaCompra();
  }, [handleNuevaCompra, insumoParaCompra, closeNuevaCompra]);

  // ── BÚSQUEDA (debounced) ─────────────────────────────────────
  const [searchInput, setSearchInput] = useState('');
  const searchDebounced = useDebounce(searchInput, 300);

  useEffect(() => { setBusqueda(searchDebounced); }, [searchDebounced, setBusqueda]);

  const [hoveredTab, setHoveredTab] = useState(null);

  const handleImagenInsumo = useCallback(async (file) => {
    if (!isFormOpen || !form.id) return;
    await handleImagenUploadInsumo(form.id, file);
    marcarImagenActualizada();
  }, [isFormOpen, form.id, handleImagenUploadInsumo, marcarImagenActualizada]);

  // ── RENDER ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen">

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="morae-enter px-6 pt-8 pb-6 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <p className="eyebrow-morae mb-1">
              Inventario · {fechaEyebrow}
            </p>
            <h1
              className="font-serif text-3xl leading-tight sm:text-4xl"
              style={{ color: 'var(--morae-espresso)' }}
            >
              Almacén de Insumos
            </h1>
            <p
              className="mt-1.5 text-sm"
              style={{ color: 'var(--morae-text-muted)', maxWidth: 460 }}
            >
              Seguimiento de stock, costos por gramo e inversiones en materia prima.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <label className="relative group flex-1 lg:w-64">
              <Search
                size={14}
                strokeWidth={1.8}
                className="absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none transition-colors"
                style={{ color: 'var(--morae-text-muted)' }}
              />
              <span className="sr-only">Buscar insumo</span>
              <input
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                placeholder="Buscar ingrediente..."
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
              onClick={isFormOpen ? closeForm : openCreate}
              className="btn-morae shrink-0"
            >
              <PackagePlus size={15} strokeWidth={1.8} />
              <span className="hidden sm:inline">Nuevo Insumo</span>
            </button>
          </div>
        </div>
      </header>

      <KpisAlmacen
        totalInsumos={metricas?.total_insumos ?? 0}
        totalAlertas={metricas?.total_alertas ?? 0}
        insumosAlerta={metricas?.insumos_alerta ?? []}
        valorTotal={metricas?.valor_total ?? 0}
        loading={metricasLoading}
      />

      <TabsFiltroAlmacen
        categoriaSeleccionada={categoria}
        onSeleccionar={setCategoria}
        totalAgotados={metricas?.total_agotados ?? 0}
        totalAlertas={metricas?.total_alertas ?? 0}
        hoveredTab={hoveredTab}
        onHoverTab={setHoveredTab}
      />

      <GridInsumos
        loading={loading}
        filteredInsumos={insumos}
        totalAlertas={metricas?.total_alertas ?? 0}
        userRole={userRole}
        actionLoading={actionLoading}
        tieneAlerta={(insumo) => insumo.alerta}
        onEdit={openEdit}
        onHistorial={fetchHistorialInsumo}
        onRevision={openRevision}
        onDelete={handleSoftDelete}
        onNuevaCompra={openNuevaCompra}
        onCorregirCosto={openCorreccionCosto}
        onVerTodasAlertas={() => setCategoria('__REVISAR__')}
      />

      <PaginacionMorae
        pagina={pagina}
        tamanoPagina={TAMANO_PAGINA_ALMACEN}
        total={totalFiltrado}
        onCambiarPagina={setPagina}
        loading={loading}
      />

      {/* ── Drawer de formulario ───────────────────────────── */}
      <InsumoDrawer
        isOpen={isFormOpen}
        form={form}
        onInputChange={handleInputChange}
        onIconoSelect={handleIconoSelect}
        onSubmit={handleSubmit}
        onClose={closeForm}
        typoSugerencia={typoSugerencia}
        onDismissTypo={dismissTypo}
        sugerenciasFiltradas={sugerenciasFiltradas}
        onSeleccionarSugerencia={seleccionarSugerencia}
        actionLoading={formLoading}
        puedeEditarFinancieros={puedeEditarFinancieros}
        pendienteConfirmacion={pendienteConfirmacion}
        onCancelarConfirmacion={() => setPendienteConfirmacion(false)}
        onImagenUpload={handleImagenInsumo}
        puedeCorregirCosto={puedeCorregirCosto}
        onAbrirCorreccionCosto={openCorreccionCosto} 
      />

      {/* ── Modales ────────────────────────────────────────── */}
      <HistorialModal
        isOpen={isHistorialOpen}
        nombreInsumo={selectedInsumoName}
        historialData={historialData}
        onClose={closeHistorial}
      />

      <RevisionModal
        isOpen={isRevisionOpen}
        insumo={insumoRevision}
        diasAlerta={DIAS_ALERTA_INACTIVIDAD}
        actionLoading={actionLoading}
        onAccion={handleAccionRevision}
        onClose={closeRevision}
      />

      <ModalNuevaCompra
        isOpen={isNuevaCompraOpen}
        insumo={insumoParaCompra}
        loading={actionLoading}
        onConfirmar={handleConfirmarCompra}
        onClose={closeNuevaCompra}
      />

      <ModalCorreccionCosto
        isOpen={isCorreccionOpen}
        insumo={insumoParaCorregir}
        loading={actionLoading}
        onConfirmar={handleConfirmarCorreccion}
        onClose={closeCorreccionCosto}
      />

    </div>
  );
}

Insumos.propTypes = { userRole: PropTypes.string };
/* [END OF MODIFICATION]: Insumos.jsx — DT-PAGINACION-ALMACEN. Búsqueda
   debounced (300ms) propagada a useInsumos, categoría controlada por
   el hook (resetea página), KPIs y tabs alimentados por
   metricas (RPC global), GridInsumos recibe insumos ya paginados/
   filtrados del servidor, agrega <PaginacionMorae> debajo del grid.
   metricasLoading no se usa aún en UI (los KPIs muestran 0 durante la
   carga inicial) — aceptado como comportamiento visual menor, no
   bloqueante. */