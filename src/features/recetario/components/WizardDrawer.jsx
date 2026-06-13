/* [FILE]: src/features/recetario/components/WizardDrawer.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module recetario/components/WizardDrawer
 * @description Drawer lateral con stepper de 4 etapas para crear/editar recetas.
 * Puramente visual — toda la lógica viene de useRecetaWizard vía props.
 */
import { useState, useRef, useMemo } from 'react';
import { ICONOS_RECETAS, PRESENTACIONES, COLORES_ACENTO, CATEGORIAS_RECETA } from '../constants';

const ETAPAS_LABELS = ['Información', 'Ingredientes', 'Preparación', 'Confirmar'];

/**
 * @param {object}   props
 * @param {boolean}  props.isOpen
 * @param {number}   props.wizardEtapa
 * @param {object}   props.form
 * @param {boolean}  props.modoEdicion
 * @param {boolean}  props.actionLoading
 * @param {Array}    props.insumos          - catálogo completo para el buscador
 * @param {Function} props.onClose
 * @param {Function} props.onAvanzar
 * @param {Function} props.onRetroceder
 * @param {Function} props.onFormChange     - (campo, valor) => void
 * @param {Function} props.onAgregarIng     - (insumo) => void
 * @param {Function} props.onActualizarIng  - (id, valor) => void
 * @param {Function} props.onEliminarIng    - (id) => void
 * @param {Function} props.onGuardar        - (esBorrador) => void
 */
export function WizardDrawer({
  isOpen, wizardEtapa, form, modoEdicion, actionLoading, insumos,
  onClose, onAvanzar, onRetroceder,
  onFormChange, onAgregarIng, onActualizarIng, onEliminarIng, onGuardar,
}) {
  const [busquedaIng, setBusquedaIng]         = useState('');
  const [buscadorFocused, setBuscadorFocused] = useState(false);
  const cintaIconosRef                        = useRef(null);

  const insumosFiltrados = useMemo(() => {
    const base = busquedaIng.trim()
      ? insumos.filter(i => i.nombre.toLowerCase().includes(busquedaIng.toLowerCase()))
      : insumos.slice(0, 8);
    return base.slice(0, 8);
  }, [insumos, busquedaIng]);

  // Costo estimado para etapa 4
  const costoEstimado = useMemo(() =>
    form.ingredientes.reduce((acc, ing) => {
      const ins = insumos.find(i => i.id === ing.insumo_id);
      if (!ins || !ing.cantidad_requerida) return acc;
      return acc + parseFloat(ing.cantidad_requerida) * (ins.costo_total / (ins.cantidad_comprada || 1));
    }, 0), [form.ingredientes, insumos]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex">
        {/* Overlay */}
        <div className="flex-1 bg-[#4A1521]/30 backdrop-blur-sm" onClick={onClose} />

        {/* Panel */}
        <div className="w-full max-w-lg bg-[#FDFBF7] flex flex-col shadow-2xl border-l border-[#C18276]/20"
          style={{ animation: 'slideInRight 300ms cubic-bezier(0.4,0,0.2,1)' }}>

          {/* Header */}
          <div className="px-6 pt-5 pb-4 border-b border-[#C18276]/10 flex justify-between items-center bg-[#F9F6F0]/50">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#4A1521]">
                {modoEdicion ? 'Editar Receta' : 'Nueva Receta'}
              </h3>
              <p className="text-[11px] text-[#C18276] mt-0.5 font-medium">
                {modoEdicion
                  ? 'Puedes modificar nombre, ícono, presentación y preparación.'
                  : `Etapa ${wizardEtapa} de 4`}
              </p>
            </div>
            <button type="button" onClick={onClose}
              className="text-xl font-bold text-[#C18276] hover:text-[#4A1521] transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#C18276]/10">
              ×
            </button>
          </div>

          {/* Stepper — solo en creación */}
          {!modoEdicion && (
            <div className="px-6 py-4 border-b border-[#C18276]/10">
              <div className="flex items-center gap-0">
                {ETAPAS_LABELS.map((label, idx) => {
                  const num       = idx + 1;
                  const activa    = num === wizardEtapa;
                  const completada = num < wizardEtapa;
                  return (
                    <div key={num} className="flex items-center flex-1 last:flex-none">
                      <div className="flex flex-col items-center gap-1">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                          completada ? 'bg-emerald-400 text-white' : activa ? 'bg-[#4A1521] text-white shadow-md' : 'bg-[#C18276]/20 text-[#C18276]'
                        }`}>
                          {completada ? '✓' : num}
                        </div>
                        <span className={`text-[9px] font-medium whitespace-nowrap ${activa ? 'text-[#4A1521] font-bold' : 'text-[#C18276]/60'}`}>
                          {label}
                        </span>
                      </div>
                      {idx < 3 && (
                        <div className={`flex-1 h-px mx-1 mb-4 transition-colors duration-300 ${completada ? 'bg-emerald-300' : 'bg-[#C18276]/20'}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cuerpo scrollable */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 no-scrollbar">

            {/* ── ETAPA 1 — Información básica ── */}
            {(wizardEtapa === 1 || modoEdicion) && (
              <div className="space-y-5">
                {/* Cinta de íconos */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-2">
                    Ícono — <span className="font-normal normal-case">seleccionado: {form.icono}</span>
                  </label>
                  <div className="relative flex items-center gap-1">
                    <button type="button"
                      onClick={() => cintaIconosRef.current?.scrollBy({ left: -100, behavior: 'smooth' })}
                      className="flex-shrink-0 w-7 h-9 flex items-center justify-center bg-white border border-[#C18276]/20 rounded-lg text-[#C18276] hover:text-[#4A1521] text-xs shadow-sm">‹</button>
                    <div ref={cintaIconosRef}
                      className="flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth"
                      style={{ scrollbarWidth: 'none', width: '100%' }}>
                      {ICONOS_RECETAS.map(({ emoji, label }) => (
                        <button key={emoji} type="button" title={label}
                          onClick={() => onFormChange('icono', emoji)}
                          className={`flex-shrink-0 w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all duration-200 border-2 ${
                            form.icono === emoji ? 'bg-[#4A1521] border-[#4A1521] shadow-md scale-110' : 'bg-[#F9F6F0] border-transparent hover:border-[#C18276]/40 hover:bg-white'
                          }`}>{emoji}</button>
                      ))}
                    </div>
                    <button type="button"
                      onClick={() => cintaIconosRef.current?.scrollBy({ left: 100, behavior: 'smooth' })}
                      className="flex-shrink-0 w-7 h-9 flex items-center justify-center bg-white border border-[#C18276]/20 rounded-lg text-[#C18276] hover:text-[#4A1521] text-xs shadow-sm">›</button>
                  </div>
                </div>

                {/* Colores de acento */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-2">Color de ficha</label>
                  <div className="flex gap-2">
                    {COLORES_ACENTO.map(color => (
                      <button key={color} type="button" onClick={() => onFormChange('colorAcento', color)}
                        className={`w-7 h-7 rounded-full transition-all duration-200 ${form.colorAcento === color ? 'scale-125 ring-2 ring-offset-2 ring-[#4A1521]' : 'hover:scale-110'}`}
                        style={{ backgroundColor: color }} />
                    ))}
                  </div>
                </div>

                {/* Nombre */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Nombre de la receta</label>
                  <input type="text" maxLength={80} autoComplete="off" spellCheck="false"
                    value={form.nombre} onChange={e => onFormChange('nombre', e.target.value)}
                    placeholder="Ej. Gelatina Mosaico Clásica"
                    className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl px-3 py-2 text-sm text-[#4A1521] focus:outline-none focus:border-[#4A1521]"
                  />
                </div>

                {/* Categoría + Presentación */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Categoría</label>
                    <select value={form.categoria} onChange={e => onFormChange('categoria', e.target.value)}
                      className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl p-2 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521]">
                      {CATEGORIAS_RECETA.filter(c => c !== 'Todos').map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Presentación</label>
                    <select value={form.tipoPresentacion} onChange={e => onFormChange('tipoPresentacion', e.target.value)}
                      className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl p-2 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521]">
                      {PRESENTACIONES.map(p => <option key={p.value} value={p.value}>{p.svg} {p.label}</option>)}
                    </select>
                  </div>
                </div>

                {/* Cantidad base */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">
                    Cantidad base (unidades a producir)
                  </label>
                  <input type="number" min="1" step="1" disabled={modoEdicion}
                    value={form.cantidadBase} onChange={e => onFormChange('cantidadBase', e.target.value)}
                    onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                    placeholder="Ej. 12"
                    className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl px-3 py-2 text-sm text-[#4A1521] focus:outline-none focus:border-[#4A1521] disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  {modoEdicion && (
                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276]">
                        Preparación
                      </label>
                      <p className="text-[10px] text-[#C18276]/60">
                        Puedes actualizar los pasos de preparación sin crear una variante.
                      </p>
                      <textarea rows={8}
                        value={form.preparacion}
                        onChange={e => onFormChange('preparacion', e.target.value)}
                        placeholder={'1. Prepara los ingredientes...\n2. Mezcla...\n3. Refrigera por 4 horas...'}
                        className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl px-3 py-2 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521] resize-none leading-relaxed"
                      />
                      <p className="text-[10px] text-[#C18276]/40 text-right">
                        {form.preparacion.length} caracteres
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── ETAPA 2 — Ingredientes ── */}
            {wizardEtapa === 2 && !modoEdicion && (
              <div className="space-y-4">
                <p className="text-[11px] text-[#C18276] font-medium">
                  Ingredientes para producir <span className="font-bold text-[#4A1521]">{form.cantidadBase} unidades</span>
                </p>

                {/* Buscador */}
                <div className="relative">
                  <input type="text" value={busquedaIng}
                    onChange={e => setBusquedaIng(e.target.value)}
                    onFocus={() => setBuscadorFocused(true)}
                    onBlur={() => setTimeout(() => setBuscadorFocused(false), 150)}
                    placeholder="Buscar y agregar ingrediente..."
                    className="w-full bg-white border border-[#C18276]/20 rounded-xl px-3 py-2 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521]"
                  />
                  {(busquedaIng || buscadorFocused) && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#C18276]/20 rounded-xl shadow-lg z-10 max-h-48 overflow-y-auto">
                      {insumosFiltrados.filter(ins => !form.ingredientes.find(i => i.insumo_id === ins.id)).length === 0 ? (
                        <p className="text-[11px] text-[#C18276] p-3 text-center">Sin resultados</p>
                      ) : (
                        insumosFiltrados
                          .filter(ins => !form.ingredientes.find(i => i.insumo_id === ins.id))
                          .map(ins => (
                            <button key={ins.id} type="button" onMouseDown={() => { onAgregarIng(ins); setBusquedaIng(''); }}
                              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#F9F6F0] transition-colors text-left">
                              <span className="text-base">{ins.icono}</span>
                              <div>
                                <p className="text-xs font-medium text-[#4A1521]">{ins.nombre}</p>
                                <p className="text-[10px] text-[#C18276]/70">Stock: {ins.cantidad_comprada} {ins.unidad_medida}</p>
                              </div>
                            </button>
                          ))
                      )}
                    </div>
                  )}
                </div>

                {/* Lista de ingredientes */}
                {form.ingredientes.length === 0 ? (
                  <div className="text-center py-8 border border-dashed border-[#C18276]/30 rounded-xl">
                    <p className="text-sm text-[#C18276]/60">Busca y agrega ingredientes arriba</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {form.ingredientes.map(ing => {
                      const excede = parseFloat(ing.cantidad_requerida) > ing.stock_disponible;
                      return (
                        <div key={ing.insumo_id}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${excede ? 'bg-rose-50 border-rose-200' : 'bg-[#F9F6F0]/60 border-[#C18276]/10'}`}>
                          <span className="text-lg flex-shrink-0">{ing.icono}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#4A1521] truncate">{ing.nombre}</p>
                            <p className="text-[10px] text-[#C18276]/60">Stock: {ing.stock_disponible} {ing.unidad_medida}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input type="number" min="0.001" step="any"
                              value={ing.cantidad_requerida}
                              onChange={e => onActualizarIng(ing.insumo_id, e.target.value)}
                              onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                              placeholder="0"
                              className={`w-20 text-xs text-center bg-white border rounded-lg px-2 py-1.5 focus:outline-none ${excede ? 'border-rose-300' : 'border-[#C18276]/20 focus:border-[#4A1521]'}`}
                            />
                            <span className="text-[10px] text-[#C18276]/60 w-6">{ing.unidad_medida}</span>
                          </div>
                          <button type="button" onClick={() => onEliminarIng(ing.insumo_id)}
                            className="text-rose-300 hover:text-rose-500 transition-colors p-1">×</button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ── ETAPA 3 — Preparación ── */}
            {wizardEtapa === 3 && !modoEdicion && (
              <div className="space-y-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276]">Preparación</label>
                <p className="text-[10px] text-[#C18276]/60">
                  Usa numeración (1. 2. 3.) para organizar los pasos.
                </p>
                <textarea rows={10} value={form.preparacion}
                  onChange={e => onFormChange('preparacion', e.target.value)}
                  placeholder={'1. Prepara los ingredientes...\n2. Mezcla...\n3. Refrigera por 4 horas...'}
                  className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl px-3 py-2 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521] resize-none leading-relaxed"
                />
                <p className="text-[10px] text-[#C18276]/40 text-right">{form.preparacion.length} caracteres</p>
              </div>
            )}

            {/* ── ETAPA 4 — Confirmación ── */}
            {wizardEtapa === 4 && !modoEdicion && (
              <div className="space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C18276]">Vista previa</p>
                <div className="bg-white rounded-2xl border border-[#C18276]/20 p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm"
                      style={{ backgroundColor: form.colorAcento + '20' }}>
                      {form.icono}
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-base text-[#4A1521]">{form.nombre || '—'}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="px-2 py-0.5 bg-[#C18276]/10 text-[#C18276] rounded text-[10px] font-semibold">{form.categoria}</span>
                        <span className="text-[10px] text-[#C18276]/60">
                          {PRESENTACIONES.find(p => p.value === form.tipoPresentacion)?.svg}{' '}
                          {PRESENTACIONES.find(p => p.value === form.tipoPresentacion)?.label}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 bg-[#F9F6F0]/60 p-3 rounded-xl">
                    <div>
                      <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]/70">Cantidad base</p>
                      <p className="text-sm font-bold text-[#4A1521] mt-0.5">{form.cantidadBase} unidades</p>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]/70">Ingredientes</p>
                      <p className="text-sm font-bold text-[#4A1521] mt-0.5">{form.ingredientes.length}</p>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-[#C18276]/10">
                      <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]/70">Costo base estimado</p>
                      <p className="text-sm font-bold text-[#4A1521] mt-0.5">
                        ${costoEstimado.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#C18276] mb-2">Ingredientes</p>
                    <div className="space-y-1.5">
                      {form.ingredientes.map(ing => (
                        <div key={ing.insumo_id} className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5">
                            <span>{ing.icono}</span>
                            <span className="text-[#4A1521] font-medium">{ing.nombre}</span>
                          </span>
                          <span className="text-[#C18276] font-semibold">{ing.cantidad_requerida} {ing.unidad_medida}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {form.preparacion && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Preparación</p>
                      <p className="text-[11px] text-[#4A1521]/70 leading-relaxed line-clamp-4">{form.preparacion}</p>
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-[#C18276]/60 text-center">
                  Puedes editar los metadatos después de guardar.<br/>
                  Para modificar ingredientes, usa &ldquo;Crear variante&rdquo;.
                </p>
              </div>
            )}
          </div>

          {/* Footer con acciones */}
          <div className="px-6 py-4 border-t border-[#C18276]/10 bg-[#F9F6F0]/30">
            {modoEdicion ? (
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose}
                  className="px-4 py-2 text-xs font-medium bg-[#F9F6F0] text-[#4A1521] rounded-xl hover:bg-[#C18276]/10 transition-all">
                  Cancelar
                </button>
                <button type="button" disabled={actionLoading} onClick={() => onGuardar(false)}
                  className="px-4 py-2 text-xs font-medium bg-[#4A1521] text-white rounded-xl hover:bg-[#5c1f2e] transition-all disabled:opacity-60">
                  {actionLoading ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            ) : (
              <div className="flex justify-between gap-2">
                <div>
                  {wizardEtapa > 1 && (
                    <button type="button" onClick={onRetroceder}
                      className="px-4 py-2 text-xs font-medium bg-[#F9F6F0] text-[#4A1521] rounded-xl hover:bg-[#C18276]/10 transition-all">
                      ← Atrás
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  {wizardEtapa < 4 && (
                    <button type="button" onClick={() => onGuardar(true)}
                      className="px-4 py-2 text-xs font-medium border border-[#C18276]/30 text-[#C18276] rounded-xl hover:bg-[#C18276]/10 transition-all">
                      Guardar borrador
                    </button>
                  )}
                  {wizardEtapa < 4 ? (
                    <button type="button" onClick={onAvanzar}
                      className="px-4 py-2 text-xs font-medium bg-[#4A1521] text-white rounded-xl hover:bg-[#5c1f2e] transition-all">
                      Continuar →
                    </button>
                  ) : (
                    <button type="button" disabled={actionLoading} onClick={() => onGuardar(false)}
                      className="px-4 py-2 text-xs font-medium bg-[#4A1521] text-white rounded-xl hover:bg-[#5c1f2e] transition-all disabled:opacity-60">
                      {actionLoading ? 'Guardando...' : '✓ Guardar receta'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Animación del drawer */}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </>
  );
}
/* [END OF MODIFICATION]: WizardDrawer — 4 etapas, stepper, borradores */