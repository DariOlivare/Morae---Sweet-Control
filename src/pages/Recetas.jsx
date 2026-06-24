/* [FILE]: src/pages/Recetas.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { useEffect, useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { BookOpen, Box, DollarSign, Search, Sparkles, X } from 'lucide-react';
import {
  useRecetas, useRecetaWizard, useSimulador,
  RecetaCard, WizardDrawer, SimularModal,
  CATEGORIAS_RECETA,
} from '@/features/recetario';

const fechaEyebrow = new Date()
  .toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })
  .toUpperCase();

export default function Recetas({ userRole = 'operador' }) {

  const { recetas, insumos, loading, actionLoading, cargarDatos, handleEliminar } = useRecetas();

  const {
    isDrawerOpen, wizardEtapa, form, modoEdicion, borrador, actionLoading: wizardLoading,
    abrirNuevo, abrirEdicion, reanudarBorrador, cerrarDrawer, limpiarBorrador,
    avanzarEtapa, retrocederEtapa,
    handleFormChange, agregarIngrediente, actualizarCantidadIng, eliminarIngrediente,
    handleGuardar,
  } = useRecetaWizard({ cargarDatos });

  const {
    modalReceta, cantidadSim, resultadoSim, simLoading, ingredientesBase,
    abrirSimulador, cerrarSimulador, setCantidadSim, handleSimular,
  } = useSimulador();

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  const [searchTerm, setSearchTerm] = useState('');
  const [catFiltro,  setCatFiltro]  = useState('Todos');
  const [hoveredTab, setHoveredTab] = useState(null);

  const recetasFiltradas = useMemo(() =>
    recetas.filter(r =>
      r.nombre.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (catFiltro === 'Todos' || r.categoria === catFiltro)
    ), [recetas, searchTerm, catFiltro]);

  const totalRecetas       = recetas.length;
  const recetasProducibles = recetas.filter(r => r.es_producible).length;
  const costoPromedio      = useMemo(() =>
    recetas.length > 0
      ? recetas.reduce((acc, r) => acc + (parseFloat(r.costo_por_unidad) || 0), 0) / recetas.length
      : 0
  , [recetas]);

  return (
    <div className="min-h-screen">

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="morae-enter px-6 pt-8 pb-6 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="eyebrow-morae mb-1">Colección · {fechaEyebrow}</p>
            <h1
              className="font-serif text-3xl leading-tight sm:text-4xl"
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
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Buscar receta..."
                className="input-morae w-full transition-all"
                style={{ 
                  paddingLeft: 22, 
                  paddingRight: searchTerm ? 24 : 8 // Evita que el texto se esconda detrás de la X
                }}
              />
              
              {/* Botón X Condicional */}
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 rounded-full opacity-60 hover:opacity-100 transition-opacity"
                  style={{ color: 'var(--morae-text-muted)' }}
                >
                  <X size={12} strokeWidth={2.2} />
                </button>
              )}
            </label>
            <button
              type="button" disabled
              className="relative flex items-center gap-2 px-3.5 py-2 rounded text-xs font-medium opacity-50 cursor-not-allowed shrink-0"
              style={{ border: '1px solid var(--morae-border)', color: 'var(--morae-text-muted)' }}
            >
              <Sparkles size={14} strokeWidth={1.8} /> Inspiración
              <span
                className="absolute -top-2 -right-2 px-1.5 py-0.5 text-[8px] font-bold rounded-full uppercase"
                style={{ backgroundColor: 'var(--morae-terracota)', color: 'white' }}
              >
                Pronto
              </span>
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

      {/* ── Banner borrador pendiente ─────────────────────── */}
      {borrador && !isDrawerOpen && (
        <div className="px-6 sm:px-10 lg:px-14 mb-6">
          <div
            className="flex items-center justify-between gap-4 p-4 rounded-md morae-enter"
            style={{ backgroundColor: 'var(--morae-warning-bg)', border: '1px solid var(--morae-warning-border)' }}
          >
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--morae-warning-text)' }}>
                Tienes una receta pendiente por terminar
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--morae-warning-text)', opacity: 0.8 }}>
                &ldquo;{borrador.nombre || 'Sin nombre aún'}&rdquo; — Etapa {borrador._etapa || 1} de 4
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button" onClick={limpiarBorrador}
                className="text-xs font-medium px-3 py-1.5 rounded transition-colors"
                style={{ border: '1px solid var(--morae-warning-border)', color: 'var(--morae-warning-text)' }}
              >
                Descartar
              </button>
              <button
                type="button" onClick={reanudarBorrador}
                className="text-xs font-medium px-3 py-1.5 rounded transition-colors"
                style={{ backgroundColor: 'var(--morae-warning-text)', color: 'white' }}
              >
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── KPIs border-left ───────────────────────────────── */}
      <section
        className="morae-enter morae-enter-delay-1 grid grid-cols-1 gap-8 px-6 pb-10 pt-2 sm:grid-cols-3 sm:px-10 lg:px-14"
        aria-label="Resumen de recetas"
      >
        {[
          { label: 'Recetas en carta',     valor: totalRecetas, destacado: true },
          { label: 'Producibles ahora',    valor: `${recetasProducibles} / ${totalRecetas}` },
          { label: 'Costo prom. unitario', valor: `$${costoPromedio.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
        ].map(kpi => (
          <div
            key={kpi.label}
            className="relative py-2 pl-6 transition-all"
            style={{ borderLeft: kpi.destacado ? '2px solid var(--morae-terracota)' : '2px solid var(--morae-border)' }}
            onMouseEnter={e => e.currentTarget.style.borderLeftColor = 'var(--morae-terracota)'}
            onMouseLeave={e => e.currentTarget.style.borderLeftColor = kpi.destacado ? 'var(--morae-terracota)' : 'var(--morae-border)'}
          >
            <p className="data-label-morae mb-1">{kpi.label}</p>
            <p className="font-serif text-4xl sm:text-5xl" style={{ color: 'var(--morae-espresso)' }}>
              {kpi.valor}
            </p>
          </div>
        ))}
      </section>

      {/* ── Filtros: search + pills ───────────────────────── */}
      <section className="morae-enter morae-enter-delay-2 px-6 sm:px-10 lg:px-14 mb-8">
        <div
          className="flex gap-7 overflow-x-auto no-scrollbar pb-px"
          style={{ borderBottom: '1px solid var(--morae-border)' }}
          role="tablist"
        >
          {CATEGORIAS_RECETA.map(cat => {
            const activa = catFiltro === cat;
            const isHovered = hoveredTab === cat; // Evalúa el hover individual
            
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activa}
                onClick={() => setCatFiltro(cat)}
                onMouseEnter={() => setHoveredTab(cat)} // Disparadores de evento
                onMouseLeave={() => setHoveredTab(null)}
                className="relative shrink-0 pb-4 transition-colors duration-200"
                style={{
                  fontSize:      11,
                  fontWeight:    500,
                  textTransform: 'uppercase',
                  letterSpacing: '0.14em',
                  color:         activa || isHovered
                    ? 'var(--morae-espresso)'
                    : 'var(--morae-text-muted)',
                }}
              >
                {cat}
                {/* Underline animado con previsualización al 35% */}
                <span
                  className="absolute left-0 right-0 transition-all duration-300"
                  style={{
                    bottom:          -1,
                    height:          1,
                    backgroundColor: 'var(--morae-espresso)',
                    transform:       activa ? 'scaleX(1)' : isHovered ? 'scaleX(0.35)' : 'scaleX(0)',
                    opacity:         activa ? 1 : isHovered ? 0.4 : 0,
                    transformOrigin: 'left',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Grid de recetas ───────────────────────────────── */}
      <section className="px-6 pb-20 sm:px-10 lg:px-14">
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card-morae flex animate-pulse" style={{ height: 140 }}>
                <div style={{ width: 132, backgroundColor: 'var(--morae-secondary)' }} />
                <div className="flex-1 p-4 space-y-2">
                  <div className="h-4 rounded w-2/3" style={{ backgroundColor: 'var(--morae-border)' }} />
                  <div className="h-3 rounded w-1/3" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
                </div>
              </div>
            ))}
          </div>
        ) : recetasFiltradas.length === 0 ? (
          <div
            className="grid place-items-center text-center"
            style={{ minHeight: 280, borderTop: '1px solid var(--morae-border)', borderBottom: '1px solid var(--morae-border)' }}
          >
            <div>
              <p className="font-serif text-2xl mb-2" style={{ color: 'var(--morae-espresso)' }}>
                {searchTerm || catFiltro !== 'Todos' ? 'Sin coincidencias' : 'El recetario está vacío'}
              </p>
              <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>
                {searchTerm || catFiltro !== 'Todos' ? 'Prueba otra búsqueda o categoría.' : 'Crea tu primera receta.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {recetasFiltradas.map((receta, index) => (
              <div key={receta.id} className="morae-enter" style={{ animationDelay: `${index * 60}ms` }}>
                <RecetaCard
                  receta={receta}
                  userRole={userRole}
                  actionLoading={actionLoading}
                  onEdit={abrirEdicion}
                  onSimular={abrirSimulador}
                  onDelete={handleEliminar}
                />
              </div>
            ))}
          </div>
        )}
      </section>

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

    </div>
  );
}

Recetas.propTypes = { userRole: PropTypes.string };
/* [END OF MODIFICATION]: Recetas.jsx v3 — editorial, lógica preservada */