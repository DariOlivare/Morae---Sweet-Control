/* [FILE]: src/pages/Insumos.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { useState, useEffect, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { PackagePlus, Search, X } from 'lucide-react';
import { supabase } from '../backend/supabaseClient';
import {
  useInsumos,
  useInsumoForm,
  InsumoCard,
  InsumoDrawer,
  HistorialModal,
  RevisionModal,
  DIAS_ALERTA_INACTIVIDAD,
  CATEGORIAS,
} from '@/features/almacen';

// Fecha formateada para el eyebrow
const fechaEyebrow = new Date()
  .toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })
  .toUpperCase();

export default function Insumos({ userRole = 'operador' }) {

  // ── DATOS Y CRUD ────────────────────────────────────────────
  const {
    insumos, loading, actionLoading,
    fetchInsumos, handleSoftDelete, handleMarcarRevision,
  } = useInsumos();

  // ── FORMULARIO ──────────────────────────────────────────────
  const {
    form, isFormOpen, typoSugerencia, actionLoading: formLoading,
    openCreate, openEdit, closeForm,
    handleInputChange, handleIconoSelect, handleSubmit, dismissTypo,
  } = useInsumoForm({ insumos, fetchInsumos });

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

  // ── CARGA INICIAL ───────────────────────────────────────────
  useEffect(() => { fetchInsumos(); }, [fetchInsumos]);

  // ── ALERTAS ─────────────────────────────────────────────────
  // Eliminamos la variable global del render para evitar ejecuciones infinitas
  const tieneAlerta = useCallback((insumo) => {
    if (!insumo.ultimo_registro) return true;
    // Calculamos el tiempo instantáneo solo cuando la función se ejecuta realmente
    const dias = (Date.now() - new Date(insumo.ultimo_registro).getTime()) / 86_400_000;
    return dias > DIAS_ALERTA_INACTIVIDAD;
  }, []); // <── Dependencias vacías = Referencia totalmente estable

  // Memoizamos este conteo para que tampoco corra en cada hover
  const totalAlertas = useMemo(() => insumos.filter(tieneAlerta).length, [insumos, tieneAlerta]);

  // ── FILTROS ─────────────────────────────────────────────────
  const [showAlertPopover, setShowAlertPopover] = useState(false);
  const insumosAlerta = useMemo(() => insumos.filter(tieneAlerta), [insumos, tieneAlerta]);
  const [searchTerm,            setSearchTerm]            = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const [hoveredTab,            setHoveredTab]            = useState(null);
  
  const filteredInsumos = useMemo(() =>
    insumos.filter(i => {
      const matchesSearch = i.nombre.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFiltro =
        categoriaSeleccionada === 'Todos'        ? true :
        categoriaSeleccionada === '__REVISAR__'  ? tieneAlerta(i) :
        i.categoria === categoriaSeleccionada;
      return matchesSearch && matchesFiltro;
    }), [insumos, searchTerm, categoriaSeleccionada, tieneAlerta]);

  // ── KPIs ────────────────────────────────────────────────────
  const totalInsumos = insumos.length;
  const valorTotal   = insumos.reduce((acc, i) => acc + (parseFloat(i.costo_total) || 0), 0);

  // ── RENDER ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen">

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="morae-enter px-6 pt-8 pb-6 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          {/* Título */}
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

          {/* Search + CTA */}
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
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Buscar ingrediente..."
                className="input-morae w-full transition-all"
                style={{ 
                  paddingLeft: 22, 
                  paddingRight: searchTerm ? 24 : 8 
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
              type="button"
              onClick={isFormOpen ? closeForm : openCreate}
              className="btn-morae shrink-0 inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium cursor-pointer 
                        transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring 
                        disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed 
                        [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 rounded-sm 
                        bg-primary text-primary-foreground shadow-[var(--shadow-button)] h-9 px-4 py-2 shrink-0
                        transform hover:-translate-y-1 hover:scale-[1.02] hover:bg-primary/92 hover:shadow-[var(--shadow-button-hover)] 
                        active:translate-y-0 active:scale-100"
            >
              <PackagePlus size={15} strokeWidth={1.8} />
              <span className="hidden sm:inline">Nuevo Insumo</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── KPIs border-left ───────────────────────────────── */}
      <section
        className="morae-enter morae-enter-delay-1 grid grid-cols-1 gap-8 px-6 pb-10 pt-2
                   sm:grid-cols-2 sm:px-10 lg:px-14"
        aria-label="Resumen del almacén"
      >
        {/* Insumos activos */}
        <div
          className="relative py-2 pl-6 transition-colors"
          style={{ borderLeft: '2px solid var(--morae-terracota)' }}
          onMouseEnter={e => e.currentTarget.style.borderLeftColor = 'var(--morae-vino)'}
          onMouseLeave={e => e.currentTarget.style.borderLeftColor = 'var(--morae-terracota)'}
        >
          <p className="data-label-morae mb-1">Insumos activos</p>
          <p className="font-serif text-5xl" style={{ color: 'var(--morae-espresso)' }}>
            {totalInsumos}
          </p>
          {totalAlertas > 0 && (
            <div
              className="relative inline-block mt-2"
              onMouseEnter={() => setShowAlertPopover(true)}
              onMouseLeave={() => setShowAlertPopover(false)}
            >
              <p
                className="flex items-center gap-2 text-sm cursor-default"
                style={{ color: 'var(--morae-terracota)' }}
              >
                <span className="inline-block rounded-full" style={{ width: 6, height: 6, backgroundColor: 'var(--morae-terracota)', flexShrink: 0 }} />
                {totalAlertas} requieren revisión
              </p>

              {/* Popover flotante */}
              {showAlertPopover && (
                <div
                  className="absolute left-0 bottom-full mb-2 z-40 morae-scale-up"
                    style={{
                    width:            240,
                    backgroundColor: 'var(--morae-ivory)',
                    border:           '1px solid var(--morae-border)',
                    borderRadius:     'var(--morae-radius-md)',
                    boxShadow:        'var(--morae-shadow-card)',
                    padding:          '12px 14px',
                  }}
                >
                  <p className="data-label-morae mb-2">Pendientes de revisión</p>
                  <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto no-scrollbar">
                    {insumosAlerta.map(i => (
                      <p
                        key={i.id}
                        className="flex items-center gap-2 text-xs"
                        style={{ color: 'var(--morae-espresso)' }}
                      >
                        <span>{i.icono || '🍮'}</span>
                        <span className="truncate">{i.nombre}</span>
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Inversión en bodega */}
        <div
          className="py-2 pl-6 transition-all"
          style={{ borderLeft: '2px solid var(--morae-border)' }}
          onMouseEnter={e => e.currentTarget.style.borderLeftColor = 'var(--morae-terracota)'}
          onMouseLeave={e => e.currentTarget.style.borderLeftColor = 'var(--morae-border)'}
        >
          <p className="data-label-morae mb-1">Inversión en bodega</p>
          <p
            className="font-serif text-4xl sm:text-5xl"
            style={{ color: 'var(--morae-espresso)' }}
          >
            ${valorTotal.toLocaleString('es-CO', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <p className="mt-2 text-sm" style={{ color: 'var(--morae-text-muted)' }}>
            Valor total estimado
          </p>
        </div>
      </section>

      {/* ── Tabs de categoría con underline ────────────────── */}
      <section className="morae-enter morae-enter-delay-2 px-6 sm:px-10 lg:px-14">
        <div
          className="flex gap-7 overflow-x-auto no-scrollbar pb-px"
          style={{ borderBottom: '1px solid var(--morae-border)' }}
          role="tablist"
        >
          {CATEGORIAS.map(cat => {
            const activa = categoriaSeleccionada === cat;
            const isHovered = hoveredTab === cat;

            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activa}
                onClick={() => setCategoriaSeleccionada(cat)}
                onMouseEnter={() => setHoveredTab(cat)}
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

          {totalAlertas > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={categoriaSeleccionada === '__REVISAR__'}
              onClick={() => setCategoriaSeleccionada(
                categoriaSeleccionada === '__REVISAR__' ? 'Todos' : '__REVISAR__'
              )}
              onMouseEnter={() => setHoveredTab('__REVISAR__')}
              onMouseLeave={() => setHoveredTab(null)}
              className="relative shrink-0 pb-4 transition-colors duration-200 ml-2"
              style={{
                fontSize:      11,
                fontWeight:    500,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color: categoriaSeleccionada === '__REVISAR__' || hoveredTab === '__REVISAR__'
                  ? 'var(--morae-terracota)'
                  : 'var(--morae-text-muted)',
              }}
            >
              Por revisar · {totalAlertas}
              <span
                className="absolute left-0 right-0 transition-all duration-300"
                style={{
                  bottom: -1, height: 1,
                  backgroundColor: 'var(--morae-terracota)',
                  transform: categoriaSeleccionada === '__REVISAR__' ? 'scaleX(1)' : hoveredTab === '__REVISAR__' ? 'scaleX(0.35)' : 'scaleX(0)',
                  opacity: categoriaSeleccionada === '__REVISAR__' ? 1 : hoveredTab === '__REVISAR__' ? 0.4 : 0,
                  transformOrigin: 'left',
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </button>
          )}
        </div>
      </section>

      {/* ── Grid de cards ──────────────────────────────────── */}
      <section className="px-6 pb-20 pt-10 sm:px-10 lg:px-14">

        {/* Banner alertas masivas */}
        {totalAlertas >= 5 && (
          <div
            className="mb-8 flex items-center justify-between gap-4 p-4 rounded-md
                       morae-enter"
            style={{
              backgroundColor: 'var(--morae-warning-bg)',
              border:          '1px solid var(--morae-warning-border)',
            }}
          >
            <p className="text-sm" style={{ color: 'var(--morae-warning-text)' }}>
              <strong>{totalAlertas} insumos</strong> llevan más de{' '}
              {DIAS_ALERTA_INACTIVIDAD} días sin registrar una compra.
            </p>
            <button
              type="button"
              onClick={() => setCategoriaSeleccionada('Todos')}
              className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded transition-colors"
              style={{
                backgroundColor: 'var(--morae-warning-text)',
                color:           'white',
              }}
            >
              Ver todas
            </button>
          </div>
        )}

        {/* Estados */}
        {loading ? (
          <div
            className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3"
          >
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card-morae animate-pulse">
                <div
                  className="w-full"
                  style={{
                    aspectRatio:     '4/3',
                    backgroundColor: 'var(--morae-secondary)',
                  }}
                />
                <div className="px-4 py-4 space-y-3">
                  <div className="h-4 rounded w-3/4" style={{ backgroundColor: 'var(--morae-border)' }} />
                  <div className="h-3 rounded w-1/2" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
                </div>
              </div>
            ))}
          </div>
        ) : filteredInsumos.length === 0 ? (
          <div
            className="grid place-items-center text-center"
            style={{ minHeight: 280, borderTop: '1px solid var(--morae-border)', borderBottom: '1px solid var(--morae-border)' }}
          >
            <div>
              <p className="font-serif text-2xl mb-2" style={{ color: 'var(--morae-espresso)' }}>
                Sin coincidencias
              </p>
              <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>
                Prueba otra búsqueda o categoría.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
            {filteredInsumos.map((insumo, index) => (
              <div
                key={insumo.id}
                className="morae-enter"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <InsumoCard
                  insumo={insumo}
                  userRole={userRole}
                  alerta={tieneAlerta(insumo)}
                  actionLoading={actionLoading}
                  onEdit={openEdit}
                  onHistorial={fetchHistorialInsumo}
                  onRevision={openRevision}
                  onDelete={handleSoftDelete}
                />
              </div>
            ))}
          </div>
        )}
      </section>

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
        actionLoading={formLoading}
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

    </div>
  );
}

Insumos.propTypes = { userRole: PropTypes.string };
/* [END OF MODIFICATION]: Insumos.jsx v3 — diseño editorial unificado */