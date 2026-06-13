/* [FILE]: src/pages/Insumos.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module pages/Insumos
 * @description Orquestador del módulo Almacén de Insumos.
 * Coordina hooks y componentes de features/almacen/.
 * No contiene lógica de negocio ni JSX de UI — solo conecta props.
 */
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { supabase } from '../backend/supabaseClient';
import {
  useInsumos,
  useInsumoForm,
  InsumoCard,
  InsumoFormAccordion,
  HistorialModal,
  RevisionModal,
  DIAS_ALERTA_INACTIVIDAD,
  CATEGORIAS,
} from '@/features/almacen';

export default function Insumos({ userRole = 'operador' }) {

  // ── DATOS Y CRUD ──────────────────────────────────────────────
  const {
    insumos, loading, actionLoading,
    fetchInsumos, handleSoftDelete, handleMarcarRevision,
  } = useInsumos();

  // ── FORMULARIO ────────────────────────────────────────────────
  const {
    form, isFormOpen, typoSugerencia, actionLoading: formLoading,
    openCreate, openEdit, closeForm,
    handleInputChange, handleIconoSelect, handleSubmit, dismissTypo,
  } = useInsumoForm({ insumos, fetchInsumos });

  // ── HISTORIAL ─────────────────────────────────────────────────
  const [historialData, setHistorialData]       = useState([]);
  const [isHistorialOpen, setIsHistorialOpen]   = useState(false);
  const [selectedInsumoName, setSelectedInsumoName] = useState('');

  const fetchHistorialInsumo = useCallback(async (insumoId, nombre) => {
    setHistorialData([]);
    setSelectedInsumoName(nombre);
    setIsHistorialOpen(true);
    try {
      const { data, error } = await supabase
        .from('insumos_historial')
        .select('id, insumo_id, nombre_insumo, accion_realizada, cantidad_historica, costo_historico, created_at')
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

  // ── REVISIÓN DE ALERTAS ───────────────────────────────────────
  const [isRevisionOpen, setIsRevisionOpen]   = useState(false);
  const [insumoRevision, setInsumoRevision]   = useState(null);

  const openRevision  = useCallback((insumo) => { setInsumoRevision(insumo); setIsRevisionOpen(true); }, []);
  const closeRevision = useCallback(() => { setIsRevisionOpen(false); setInsumoRevision(null); }, []);

  const handleAccionRevision = useCallback((accion) => {
    handleMarcarRevision(accion, insumoRevision, (ins) => {
      closeRevision();
      openEdit(ins);
    });
    if (accion !== 'editar') closeRevision();
  }, [handleMarcarRevision, insumoRevision, closeRevision, openEdit]);

  // ── CARGA INICIAL ─────────────────────────────────────────────
  useEffect(() => { fetchInsumos(); }, [fetchInsumos]);

  // ── SCROLL AL ABRIR FORMULARIO ────────────────────────────────
  useEffect(() => {
    if (isFormOpen) {
      setTimeout(() =>
        document.getElementById('form-insumo-anchor')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  }, [isFormOpen]);

  // ── FILTROS ───────────────────────────────────────────────────
  const [searchTerm, setSearchTerm]                     = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const cintaCategoriasRef                              = useRef(null);

  const scrollCinta = (dir) =>
    cintaCategoriasRef.current?.scrollBy({ left: dir === 'left' ? -240 : 240, behavior: 'smooth' });

  const filteredInsumos = useMemo(() =>
    insumos.filter(i =>
      i.nombre.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (categoriaSeleccionada === 'Todos' || i.categoria === categoriaSeleccionada)
    ), [insumos, searchTerm, categoriaSeleccionada]);

  // ── KPIs ──────────────────────────────────────────────────────
  const totalInsumos       = insumos.length;
  const valorTotal         = insumos.reduce((acc, i) => acc + (parseFloat(i.costo_total) || 0), 0);

  // ── ALERTAS ───────────────────────────────────────────────────
  const ahora = Date.now();
  const tieneAlerta = useCallback((insumo) => {
    if (!insumo.ultimo_registro) return true;
    const dias = (ahora - new Date(insumo.ultimo_registro).getTime()) / 86_400_000;
    return dias > DIAS_ALERTA_INACTIVIDAD;
  }, [ahora]);

  const totalAlertas   = insumos.filter(tieneAlerta).length;
  const insumosAlerta  = insumos.filter(tieneAlerta);

  // ── FAB ───────────────────────────────────────────────────────
  const handleFabEnter = (e) => {
    const icon = e.currentTarget.querySelector('.fab-icon');
    const text = e.currentTarget.querySelector('.fab-text');
    if (!isFormOpen) {
      icon.style.transform = 'rotate(45deg)';
      text.style.maxWidth = '160px'; text.style.opacity = '1'; text.style.marginLeft = '10px';
    } else { icon.style.transform = 'rotate(0deg)'; }
  };
  const handleFabLeave = (e) => {
    const icon = e.currentTarget.querySelector('.fab-icon');
    const text = e.currentTarget.querySelector('.fab-text');
    if (!isFormOpen) {
      icon.style.transform = 'rotate(0deg)';
      text.style.maxWidth = '0px'; text.style.opacity = '0'; text.style.marginLeft = '0px';
    } else { icon.style.transform = 'rotate(45deg)'; }
  };

  // DEBUG TEMPORAL — eliminar tras confirmar
  console.log('[Insumos] userRole recibido:', userRole);
  console.log('[Insumos] tipo:', typeof userRole);

  // ── RENDER ────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F9F6F0] p-4 md:p-6 text-[#4A1521]">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-serif font-bold tracking-tight text-[#4A1521]">
              Almacén de Insumos
            </h1>
            {totalAlertas > 0 && totalAlertas <= 4 && (
              <div className="relative group/badge">
                <button type="button"
                  className="w-6 h-6 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm hover:bg-amber-600 transition-colors">
                  {totalAlertas}
                </button>
                <div className="absolute left-0 top-8 z-20 w-56 bg-white border border-amber-200 rounded-xl shadow-lg p-3 hidden group-hover/badge:block">
                  <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-2">
                    ⚠️ Insumos sin compra reciente
                  </p>
                  {insumosAlerta.map(i => (
                    <p key={i.id} className="text-xs text-[#4A1521] font-medium py-0.5 flex items-center gap-1.5">
                      <span>{i.icono}</span>{i.nombre}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
          <p className="text-sm text-[#C18276] font-medium">Control milimétrico de costos e ingredientes Morae</p>
        </div>

        {/* FAB */}
        <button type="button"
          onClick={isFormOpen ? closeForm : openCreate}
          onMouseEnter={handleFabEnter}
          onMouseLeave={handleFabLeave}
          className="px-4 py-2.5 bg-[#4A1521] text-[#F9F6F0] rounded-xl font-medium shadow-sm hover:bg-[#5c1f2e] transition-colors duration-300 flex items-center overflow-hidden">
          <span className="fab-icon inline-block text-base leading-none flex-shrink-0"
            style={{ transform: isFormOpen ? 'rotate(45deg)' : 'rotate(0deg)', transition: 'transform 300ms cubic-bezier(0.4,0,0.2,1)' }}>✕</span>
          <span className="fab-text whitespace-nowrap text-sm font-medium overflow-hidden"
            style={{ maxWidth: isFormOpen ? '160px' : '0px', opacity: isFormOpen ? 1 : 0, marginLeft: isFormOpen ? '10px' : '0px', transition: 'max-width 300ms cubic-bezier(0.4,0,0.2,1), opacity 250ms ease, margin-left 300ms ease' }}>
            {isFormOpen ? 'Cerrar Formulario' : 'Registrar Insumo'}
          </span>
        </button>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-[#C18276]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C18276]">Ingredientes Activos</p>
            <h3 className="text-2xl font-bold font-serif text-[#4A1521] mt-1">{totalInsumos}</h3>
          </div>
          <div className="text-2xl p-3 bg-[#F9F6F0] rounded-xl">📦</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#C18276]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C18276]">Inversión en Bodega</p>
            <h3 className="text-2xl font-bold font-serif text-[#4A1521] mt-1">
              ${valorTotal.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="text-2xl p-3 bg-[#F9F6F0] rounded-xl">💰</div>
        </div>
      </div>

      {/* FORMULARIO ACCORDION */}
      <InsumoFormAccordion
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

      {/* FILTROS */}
      <div className="bg-white rounded-2xl border border-[#C18276]/10 px-4 py-3 shadow-sm mb-6 flex items-center gap-3">
        <div className="relative flex-shrink-0 w-52">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C18276" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </span>
          <input type="text" placeholder="Buscar insumo..." value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-7 py-2 bg-[#F9F6F0]/60 border border-[#C18276]/20 rounded-xl text-xs text-[#4A1521] placeholder-[#C18276]/50 focus:outline-none focus:border-[#4A1521] transition-all"
          />
          {searchTerm && (
            <button type="button" onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-2 flex items-center text-[#C18276] hover:text-[#4A1521] transition-colors">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>
        <div className="h-6 w-px bg-[#C18276]/20 flex-shrink-0" />
        <button type="button" onClick={() => scrollCinta('left')}
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg border border-[#C18276]/20 text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-sm font-light">‹</button>
        <div ref={cintaCategoriasRef}
          className="flex gap-2 overflow-x-auto no-scrollbar scroll-smooth flex-1"
          style={{ scrollbarWidth: 'none' }}>
          {CATEGORIAS.map(cat => (
            <button key={cat} type="button" onClick={() => setCategoriaSeleccionada(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200 border flex-shrink-0 ${
                categoriaSeleccionada === cat
                  ? 'bg-[#4A1521] border-[#4A1521] text-[#F9F6F0] shadow-sm'
                  : 'bg-white border-[#C18276]/20 text-[#4A1521] hover:bg-[#F9F6F0]'
              }`}>{cat}</button>
          ))}
        </div>
        <button type="button" onClick={() => scrollCinta('right')}
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg border border-[#C18276]/20 text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-sm font-light">›</button>
      </div>

      {/* BANNER ALERTAS MASIVAS */}
      {totalAlertas >= 5 && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
              <span className="text-lg">⚠️</span>
            </div>
            <div>
              <p className="text-sm font-bold text-amber-800">
                {totalAlertas} insumos llevan más de {DIAS_ALERTA_INACTIVIDAD} días sin registrar una compra
              </p>
              <p className="text-[11px] text-amber-600/80 mt-0.5">Revisa las fichas marcadas con ⚠️ y confirma su estado actual.</p>
            </div>
          </div>
          <button type="button" onClick={() => setCategoriaSeleccionada('Todos')}
            className="flex-shrink-0 px-3 py-1.5 bg-amber-600 text-white text-xs font-medium rounded-lg hover:bg-amber-700 transition-colors">
            Ver todas
          </button>
        </div>
      )}

      {/* GRID DE FICHAS */}
      {loading ? (
        <div className="text-center py-12 text-sm text-[#C18276] font-medium animate-pulse">
          Desplegando bóveda de insumos...
        </div>
      ) : filteredInsumos.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-[#C18276]/30 text-sm text-[#C18276]">
          No se encontraron insumos registrados en esta categoría.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredInsumos.map(insumo => (
            <InsumoCard
              key={insumo.id}
              insumo={insumo}
              userRole={userRole}
              alerta={tieneAlerta(insumo)}
              actionLoading={actionLoading}
              onEdit={openEdit}
              onHistorial={fetchHistorialInsumo}
              onRevision={openRevision}
              onDelete={handleSoftDelete}
            />
          ))}
        </div>
      )}

      {/* MODALES */}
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
/* [END OF MODIFICATION]: Insumos.jsx — orquestador limpio, DT-04 cerrado */