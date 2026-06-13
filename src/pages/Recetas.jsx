/* [FILE]: src/pages/Recetas.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module pages/Recetas
 * @description Orquestador del módulo Recetario Maestro.
 * Coordina hooks y componentes de features/recetario/.
 * No contiene lógica de negocio ni JSX de UI — solo conecta props.
 */
import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  useRecetas,
  useRecetaWizard,
  useSimulador,
  RecetaCard,
  WizardDrawer,
  SimularModal,
  CATEGORIAS_RECETA,
} from '@/features/recetario';

export default function Recetas({ userRole = 'operador' }) {

  // ── DATOS Y CRUD ──────────────────────────────────────────────
  const {
    recetas, insumos, loading, actionLoading,
    cargarDatos, handleEliminar,
  } = useRecetas();

  // ── WIZARD ────────────────────────────────────────────────────
  const {
    isDrawerOpen, wizardEtapa, form, modoEdicion, borrador, actionLoading: wizardLoading,
    abrirNuevo, abrirEdicion, reanudarBorrador, cerrarDrawer, limpiarBorrador,
    avanzarEtapa, retrocederEtapa,
    handleFormChange, agregarIngrediente, actualizarCantidadIng, eliminarIngrediente,
    handleGuardar,
  } = useRecetaWizard({ cargarDatos });

  // ── SIMULADOR ─────────────────────────────────────────────────
  const {
    modalReceta, cantidadSim, resultadoSim, simLoading,
    ingredientesBase,                          // ← nuevo
    abrirSimulador, cerrarSimulador, setCantidadSim, handleSimular,
  } = useSimulador()

  // ── CARGA INICIAL ─────────────────────────────────────────────
  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  // ── FILTROS ───────────────────────────────────────────────────
  const [searchTerm, setSearchTerm] = useState('');
  const [catFiltro, setCatFiltro]   = useState('Todos');
  const cintaCatRef                 = useRef(null);
  const [fabHover, setFabHover] = useState(false);

  const scrollCinta = useCallback((dir) =>
    cintaCatRef.current?.scrollBy({ left: dir === 'left' ? -200 : 200, behavior: 'smooth' }), []);

  const recetasFiltradas = useMemo(() =>
    recetas.filter(r =>
      r.nombre.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (catFiltro === 'Todos' || r.categoria === catFiltro)
    ), [recetas, searchTerm, catFiltro]);

  // ── KPIs ──────────────────────────────────────────────────────
  const totalRecetas       = recetas.length;
  const recetasProducibles = recetas.filter(r => r.es_producible).length;
  const costoPromedio      = useMemo(() =>
    recetas.length > 0
      ? recetas.reduce((acc, r) => acc + (parseFloat(r.costo_por_unidad) || 0), 0) / recetas.length
      : 0
  , [recetas]);

  // ── RENDER ────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F9F6F0] p-4 md:p-6 text-[#4A1521]">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight text-[#4A1521]">
            Recetario Maestro
          </h1>
          <p className="text-sm text-[#C18276] font-medium mt-0.5">
            Fórmulas base, costos por unidad y simulación de escala
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Botón Inspiración IA — bloqueado */}
          <div className="relative">
            <button type="button" disabled
              className="px-3 py-2.5 bg-white border border-[#C18276]/30 text-[#C18276] rounded-xl text-xs font-medium opacity-60 cursor-not-allowed flex items-center gap-2">
              <span>✦</span> Inspiración
            </button>
            <span className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-[#C18276] text-white text-[8px] font-bold rounded-full uppercase tracking-wider">
              Pronto
            </span>
          </div>

          {/* FAB Nueva Receta — patrón idéntico al de Insumos */}
          <button type="button"
            onClick={isDrawerOpen ? cerrarDrawer : abrirNuevo}
            onMouseEnter={() => setFabHover(true)}
            onMouseLeave={() => setFabHover(false)}
            className="px-4 py-2.5 bg-[#4A1521] text-[#F9F6F0] rounded-xl font-medium shadow-sm hover:bg-[#5c1f2e] transition-colors duration-300 flex items-center overflow-hidden">
            <span
              className="fab-icon inline-block text-base leading-none flex-shrink-0"
              style={{
                transform: (isDrawerOpen || fabHover) ? 'rotate(45deg)' : 'rotate(0deg)',
                transition: 'transform 300ms cubic-bezier(0.4,0,0.2,1)'
              }}>
              ✕
            </span>
            <span
              className="fab-text whitespace-nowrap text-sm font-medium overflow-hidden"
              style={{
                maxWidth: (isDrawerOpen || fabHover) ? '160px' : '0px',
                opacity:  (isDrawerOpen || fabHover) ? 1 : 0,
                marginLeft: (isDrawerOpen || fabHover) ? '10px' : '0px',
                transition: 'max-width 300ms cubic-bezier(0.4,0,0.2,1), opacity 250ms ease, margin-left 300ms ease'
              }}>
              {isDrawerOpen ? 'Cerrar Formulario' : 'Nueva Receta'}
            </span>
          </button>
        </div>
      </div>

      {/* BANNER BORRADOR PENDIENTE */}
      {borrador && !isDrawerOpen && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xl">📝</span>
            <div>
              <p className="text-sm font-bold text-amber-800">Tienes una receta pendiente por terminar</p>
              <p className="text-[11px] text-amber-600/80 mt-0.5">
                &ldquo;{borrador.nombre || 'Sin nombre aún'}&rdquo; — Etapa {borrador._etapa || 1} de 4
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={limpiarBorrador}
              className="px-3 py-1.5 text-[11px] font-medium text-amber-700 border border-amber-300 rounded-lg hover:bg-amber-100 transition-colors">
              Descartar
            </button>
            <button type="button" onClick={reanudarBorrador}
              className="px-3 py-1.5 text-[11px] font-medium bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors">
              Continuar
            </button>
          </div>
        </div>
      )}

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-[#C18276]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C18276]">Recetas en Carta</p>
            <h3 className="text-2xl font-bold font-serif text-[#4A1521] mt-1">{totalRecetas}</h3>
          </div>
          <div className="text-2xl p-3 bg-[#F9F6F0] rounded-xl">🍰</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#C18276]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C18276]">Producibles Ahora</p>
            <h3 className="text-2xl font-bold font-serif text-[#4A1521] mt-1">
              {recetasProducibles}
              <span className="text-sm font-normal text-[#C18276] ml-1">/ {totalRecetas}</span>
            </h3>
          </div>
          <div className="text-2xl p-3 bg-[#F9F6F0] rounded-xl">✅</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#C18276]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C18276]">Costo Prom. Unitario</p>
            <h3 className="text-2xl font-bold font-serif text-[#4A1521] mt-1">
              ${costoPromedio.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="text-2xl p-3 bg-[#F9F6F0] rounded-xl">💰</div>
        </div>
      </div>

      {/* FILTROS */}
      <div className="bg-white rounded-2xl border border-[#C18276]/10 px-4 py-3 shadow-sm mb-6 flex items-center gap-3">
        <div className="relative flex-shrink-0 w-52">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C18276" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </span>
          <input type="text" placeholder="Buscar receta..." value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-7 py-2 bg-[#F9F6F0]/60 border border-[#C18276]/20 rounded-xl text-xs text-[#4A1521] placeholder-[#C18276]/50 focus:outline-none focus:border-[#4A1521] transition-all"
          />
          {searchTerm && (
            <button type="button" onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-2 flex items-center text-[#C18276] hover:text-[#4A1521]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>
        <div className="h-6 w-px bg-[#C18276]/20 flex-shrink-0" />
        <button type="button" onClick={() => scrollCinta('left')}
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg border border-[#C18276]/20 text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-sm">‹</button>
        <div ref={cintaCatRef}
          className="flex gap-2 overflow-x-auto no-scrollbar scroll-smooth flex-1"
          style={{ scrollbarWidth: 'none' }}>
          {CATEGORIAS_RECETA.map(cat => (
            <button key={cat} type="button" onClick={() => setCatFiltro(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200 border flex-shrink-0 ${
                catFiltro === cat
                  ? 'bg-[#4A1521] border-[#4A1521] text-[#F9F6F0] shadow-sm'
                  : 'bg-white border-[#C18276]/20 text-[#4A1521] hover:bg-[#F9F6F0]'
              }`}>{cat}</button>
          ))}
        </div>
        <button type="button" onClick={() => scrollCinta('right')}
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg border border-[#C18276]/20 text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-sm">›</button>
      </div>

      {/* GRID DE FICHAS */}
      {loading ? (
        <div className="text-center py-12 text-sm text-[#C18276] font-medium animate-pulse">
          Cargando recetario boutique...
        </div>
      ) : recetasFiltradas.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-[#C18276]/30">
          <p className="text-3xl mb-3">🍰</p>
          <p className="text-sm text-[#C18276] font-medium">
            {searchTerm || catFiltro !== 'Todos'
              ? 'No hay recetas que coincidan con los filtros.'
              : 'El recetario está vacío. Crea tu primera receta.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {recetasFiltradas.map(receta => (
            <RecetaCard
              key={receta.id}
              receta={receta}
              userRole={userRole}
              actionLoading={actionLoading}
              onEdit={abrirEdicion}
              onSimular={abrirSimulador}
              onDelete={handleEliminar}
            />
          ))}
        </div>
      )}

      {/* WIZARD DRAWER */}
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
      />

      {/* MODAL SIMULAR */}
      <SimularModal
        receta={modalReceta}
        cantidadSim={cantidadSim}
        resultadoSim={resultadoSim}
        simLoading={simLoading}
        ingredientesBase={ingredientesBase}    // ← nuevo
        onCantidadChange={(val) => { setCantidadSim(val); }}
        onSimular={handleSimular}
        onClose={cerrarSimulador}
      />

    </div>
  );
}

Recetas.propTypes = { userRole: PropTypes.string };
/* [END OF MODIFICATION]: Recetas.jsx — orquestador limpio, DT-05 cerrado */