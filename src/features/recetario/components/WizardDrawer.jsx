/* [FILE]: src/features/recetario/components/WizardDrawer.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
/**
 * @module recetario/components/WizardDrawer
 * @description Drawer lateral con stepper de 4 etapas. Piel editorial v3 —
 * toda la lógica original (props, validaciones, navegación) se preserva.
 */
import { useState, useRef, useMemo } from 'react';
import { X } from 'lucide-react';
import { ICONOS_RECETAS, PRESENTACIONES, COLORES_ACENTO, CATEGORIAS_RECETA } from '../constants';

const ETAPAS_LABELS = ['Información', 'Ingredientes', 'Preparación', 'Confirmar'];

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

  const costoEstimado = useMemo(() =>
    form.ingredientes.reduce((acc, ing) => {
      const ins = insumos.find(i => i.id === ing.insumo_id);
      if (!ins || !ing.cantidad_requerida) return acc;
      return acc + parseFloat(ing.cantidad_requerida) * (ins.costo_total / (ins.cantidad_comprada || 1));
    }, 0), [form.ingredientes, insumos]);

  if (!isOpen) return null;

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
        className="morae-slide-right w-full max-w-lg flex flex-col border-l"
        style={{
          backgroundColor: 'var(--morae-champagne)',
          borderColor:     'var(--morae-border-soft)',
          boxShadow:        'var(--morae-shadow-drawer)',
        }}
      >

        {/* Header */}
        <div
          className="flex justify-between items-center px-6 py-5 border-b shrink-0"
          style={{ borderColor: 'var(--morae-border-soft)' }}
        >
          <div>
            <p className="eyebrow-morae mb-1">
              {modoEdicion ? 'Editar ficha' : `Etapa ${wizardEtapa} de 4`}
            </p>
            <h3 className="font-serif text-2xl leading-tight" style={{ color: 'var(--morae-espresso)' }}>
              {modoEdicion ? 'Editar Receta' : 'Nueva Receta'}
            </h3>
          </div>
          <button type="button" onClick={onClose} className="btn-morae-ghost p-2 shrink-0" aria-label="Cerrar">
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* Stepper — solo en creación */}
        {!modoEdicion && (
          <div className="px-6 py-4 border-b shrink-0" style={{ borderColor: 'var(--morae-border-soft)' }}>
            <div className="flex items-center gap-0">
              {ETAPAS_LABELS.map((label, idx) => {
                const num        = idx + 1;
                const activa     = num === wizardEtapa;
                const completada = num < wizardEtapa;
                return (
                  <div key={num} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center gap-1.5">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                        style={{
                          backgroundColor: completada ? '#10B981' : activa ? 'var(--morae-vino)' : 'var(--morae-border)',
                          color:           completada || activa ? 'white' : 'var(--morae-text-muted)',
                          boxShadow:       activa ? 'var(--morae-shadow-btn)' : 'none',
                        }}
                      >
                        {completada ? '✓' : num}
                      </div>
                      <span
                        className="text-[9px] font-medium whitespace-nowrap uppercase tracking-wider"
                        style={{ color: activa ? 'var(--morae-espresso)' : 'var(--morae-text-muted)' }}
                      >
                        {label}
                      </span>
                    </div>
                    {idx < 3 && (
                      <div
                        className="flex-1 h-px mx-1 mb-4 transition-colors duration-300"
                        style={{ backgroundColor: completada ? '#6EE7B7' : 'var(--morae-border)' }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cuerpo scrollable */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-6 py-6 space-y-6">

          {/* ── ETAPA 1 ── */}
          {(wizardEtapa === 1 || modoEdicion) && (
            <div className="space-y-6">

              {/* Cinta de íconos */}
              <div>
                <label className="eyebrow-morae block mb-3">
                  Ícono — <span className="normal-case font-normal tracking-normal" style={{ color: 'var(--morae-text-muted)' }}>seleccionado: {form.icono}</span>
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => cintaIconosRef.current?.scrollBy({ left: -100, behavior: 'smooth' })}
                    className="btn-morae-ghost px-2 py-1.5 text-xs shrink-0"
                  >‹</button>
                  <div
                    ref={cintaIconosRef}
                    className="flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth flex-1"
                  >
                    {ICONOS_RECETAS.map(({ emoji, label }) => (
                      <button
                        key={emoji} type="button" title={label}
                        onClick={() => onFormChange('icono', emoji)}
                        className="shrink-0 w-10 h-10 rounded flex items-center justify-center text-xl transition-all duration-200 border-2"
                        style={{
                          backgroundColor: form.icono === emoji ? 'var(--morae-vino)' : 'var(--morae-ivory)',
                          borderColor:     form.icono === emoji ? 'var(--morae-vino)' : 'transparent',
                          transform:       form.icono === emoji ? 'scale(1.1)' : 'scale(1)',
                        }}
                      >{emoji}</button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => cintaIconosRef.current?.scrollBy({ left: 100, behavior: 'smooth' })}
                    className="btn-morae-ghost px-2 py-1.5 text-xs shrink-0"
                  >›</button>
                </div>
              </div>

              {/* Colores de acento */}
              <div>
                <label className="eyebrow-morae block mb-3">Color de ficha</label>
                <div className="flex gap-2">
                  {COLORES_ACENTO.map(color => (
                    <button
                      key={color} type="button"
                      onClick={() => onFormChange('colorAcento', color)}
                      className="w-7 h-7 rounded-full transition-all duration-200"
                      style={{
                        backgroundColor: color,
                        transform: form.colorAcento === color ? 'scale(1.25)' : 'scale(1)',
                        boxShadow: form.colorAcento === color ? '0 0 0 2px var(--morae-champagne), 0 0 0 4px var(--morae-vino)' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Nombre */}
              <div>
                <label className="eyebrow-morae block mb-2">Nombre de la receta</label>
                <input
                  type="text" maxLength={80} autoComplete="off" spellCheck="false"
                  value={form.nombre} onChange={e => onFormChange('nombre', e.target.value)}
                  placeholder="Ej. Gelatina Mosaico Clásica"
                  className="input-morae-box"
                />
              </div>

              {/* Categoría + Presentación */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="eyebrow-morae block mb-2">Categoría</label>
                  <select
                    value={form.categoria} onChange={e => onFormChange('categoria', e.target.value)}
                    className="input-morae-box"
                  >
                    {CATEGORIAS_RECETA.filter(c => c !== 'Todos').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="eyebrow-morae block mb-2">Presentación</label>
                  <select
                    value={form.tipoPresentacion} onChange={e => onFormChange('tipoPresentacion', e.target.value)}
                    className="input-morae-box"
                  >
                    {PRESENTACIONES.map(p => <option key={p.value} value={p.value}>{p.svg} {p.label}</option>)}
                  </select>
                </div>
              </div>

              {/* Cantidad base */}
              <div>
                <label className="eyebrow-morae block mb-2">Cantidad base (unidades a producir)</label>
                <input
                  type="number" min="1" step="1" disabled={modoEdicion}
                  value={form.cantidadBase} onChange={e => onFormChange('cantidadBase', e.target.value)}
                  onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                  placeholder="Ej. 12"
                  className="input-morae-box"
                />

                {modoEdicion && (
                  <div className="space-y-2 mt-4">
                    <label className="eyebrow-morae block">Preparación</label>
                    <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>
                      Puedes actualizar los pasos de preparación sin crear una variante.
                    </p>
                    <textarea
                      rows={8}
                      value={form.preparacion}
                      onChange={e => onFormChange('preparacion', e.target.value)}
                      placeholder={'1. Prepara los ingredientes...\n2. Mezcla...\n3. Refrigera por 4 horas...'}
                      className="input-morae-box resize-none leading-relaxed"
                    />
                    <p className="text-right text-xs" style={{ color: 'var(--morae-text-soft)' }}>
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
              <p className="text-xs font-medium" style={{ color: 'var(--morae-terracota)' }}>
                Ingredientes para producir <strong>{form.cantidadBase} unidades</strong>
              </p>

              <div className="relative">
                <input
                  type="text" value={busquedaIng}
                  onChange={e => setBusquedaIng(e.target.value)}
                  onFocus={() => setBuscadorFocused(true)}
                  onBlur={() => setTimeout(() => setBuscadorFocused(false), 150)}
                  placeholder="Buscar y agregar ingrediente..."
                  className="input-morae-box"
                />
                {(busquedaIng || buscadorFocused) && (
                  <div
                    className="absolute left-0 right-0 top-full mt-1 rounded-md shadow-lg z-10 max-h-48 overflow-y-auto"
                    style={{ backgroundColor: 'var(--morae-ivory)', border: '1px solid var(--morae-border)' }}
                  >
                    {insumosFiltrados.filter(ins => !form.ingredientes.find(i => i.insumo_id === ins.id)).length === 0 ? (
                      <p className="text-xs p-3 text-center" style={{ color: 'var(--morae-text-muted)' }}>Sin resultados</p>
                    ) : (
                      insumosFiltrados
                        .filter(ins => !form.ingredientes.find(i => i.insumo_id === ins.id))
                        .map(ins => (
                          <button
                            key={ins.id} type="button"
                            onMouseDown={() => { onAgregarIng(ins); setBusquedaIng(''); }}
                            className="w-full flex items-center gap-2 px-3 py-2 transition-colors text-left"
                            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--morae-champagne)'}
                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                          >
                            <span className="text-base">{ins.icono}</span>
                            <div>
                              <p className="text-xs font-medium" style={{ color: 'var(--morae-espresso)' }}>{ins.nombre}</p>
                              <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>Stock: {ins.cantidad_comprada} {ins.unidad_medida}</p>
                            </div>
                          </button>
                        ))
                    )}
                  </div>
                )}
              </div>

              {form.ingredientes.length === 0 ? (
                <div
                  className="text-center py-8 rounded-md"
                  style={{ border: '1px dashed var(--morae-border)' }}
                >
                  <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>Busca y agrega ingredientes arriba</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {form.ingredientes.map(ing => {
                    const excede = parseFloat(ing.cantidad_requerida) > ing.stock_disponible;
                    return (
                      <div
                        key={ing.insumo_id}
                        className="flex items-center gap-3 p-3 rounded-md transition-colors"
                        style={{
                          backgroundColor: excede ? 'var(--morae-error-bg)' : 'var(--morae-champagne)',
                          border: `1px solid ${excede ? 'var(--morae-error-border)' : 'var(--morae-border-soft)'}`,
                        }}
                      >
                        <span className="text-lg shrink-0">{ing.icono}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate" style={{ color: 'var(--morae-espresso)' }}>{ing.nombre}</p>
                          <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>Stock: {ing.stock_disponible} {ing.unidad_medida}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number" min="0.001" step="any"
                            value={ing.cantidad_requerida}
                            onChange={e => onActualizarIng(ing.insumo_id, e.target.value)}
                            onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                            placeholder="0"
                            className="w-20 text-xs text-center rounded px-2 py-1.5 focus:outline-none"
                            style={{
                              backgroundColor: 'var(--morae-ivory)',
                              border: `1px solid ${excede ? '#FCA5A5' : 'var(--morae-border)'}`,
                              color: 'var(--morae-espresso)',
                            }}
                          />
                          <span className="text-xs w-6" style={{ color: 'var(--morae-text-muted)' }}>{ing.unidad_medida}</span>
                        </div>
                        <button
                          type="button" onClick={() => onEliminarIng(ing.insumo_id)}
                          className="p-1 transition-colors"
                          style={{ color: 'var(--morae-text-muted)' }}
                          onMouseEnter={e => e.currentTarget.style.color = '#E11D48'}
                          onMouseLeave={e => e.currentTarget.style.color = 'var(--morae-text-muted)'}
                        >×</button>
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
              <label className="eyebrow-morae block">Preparación</label>
              <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>
                Usa numeración (1. 2. 3.) para organizar los pasos.
              </p>
              <textarea
                rows={10} value={form.preparacion}
                onChange={e => onFormChange('preparacion', e.target.value)}
                placeholder={'1. Prepara los ingredientes...\n2. Mezcla...\n3. Refrigera por 4 horas...'}
                className="input-morae-box resize-none leading-relaxed"
              />
              <p className="text-right text-xs" style={{ color: 'var(--morae-text-soft)' }}>
                {form.preparacion.length} caracteres
              </p>
            </div>
          )}

          {/* ── ETAPA 4 — Confirmación ── */}
          {wizardEtapa === 4 && !modoEdicion && (
            <div className="space-y-4">
              <p className="eyebrow-morae">Vista previa</p>
              <div className="card-morae p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm"
                    style={{ backgroundColor: form.colorAcento + '22' }}
                  >
                    {form.icono}
                  </div>
                  <div>
                    <h4 className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>{form.nombre || '—'}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="badge-morae">{form.categoria}</span>
                      <span className="data-label-morae">
                        {PRESENTACIONES.find(p => p.value === form.tipoPresentacion)?.label}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="grid grid-cols-2 gap-3 p-3 rounded-md"
                  style={{ backgroundColor: 'var(--morae-champagne)' }}
                >
                  <div>
                    <p className="data-label-morae">Cantidad base</p>
                    <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>{form.cantidadBase} unidades</p>
                  </div>
                  <div>
                    <p className="data-label-morae">Ingredientes</p>
                    <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>{form.ingredientes.length}</p>
                  </div>
                  <div className="col-span-2 pt-2" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
                    <p className="data-label-morae">Costo base estimado</p>
                    <p className="font-serif text-lg mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
                      ${costoEstimado.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="eyebrow-morae mb-2">Ingredientes</p>
                  <div className="space-y-1.5">
                    {form.ingredientes.map(ing => (
                      <div key={ing.insumo_id} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5">
                          <span>{ing.icono}</span>
                          <span style={{ color: 'var(--morae-espresso)' }}>{ing.nombre}</span>
                        </span>
                        <span style={{ color: 'var(--morae-terracota)' }} className="font-semibold">{ing.cantidad_requerida} {ing.unidad_medida}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {form.preparacion && (
                  <div>
                    <p className="eyebrow-morae mb-1">Preparación</p>
                    <p className="text-xs leading-relaxed line-clamp-4" style={{ color: 'var(--morae-text-muted)' }}>{form.preparacion}</p>
                  </div>
                )}
              </div>
              <p className="text-xs text-center" style={{ color: 'var(--morae-text-soft)' }}>
                Puedes editar los metadatos después de guardar.<br/>
                Para modificar ingredientes, usa &ldquo;Crear variante&rdquo;.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="px-6 py-4 border-t shrink-0"
          style={{ borderColor: 'var(--morae-border-soft)', backgroundColor: 'var(--morae-ivory)' }}
        >
          {modoEdicion ? (
            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="btn-morae-ghost">Cancelar</button>
              <button type="button" disabled={actionLoading} onClick={() => onGuardar(false)} className="btn-morae">
                {actionLoading ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          ) : (
            <div className="flex justify-between gap-2">
              <div>
                {wizardEtapa > 1 && (
                  <button type="button" onClick={onRetroceder} className="btn-morae-ghost">← Atrás</button>
                )}
              </div>
              <div className="flex gap-2">
                {wizardEtapa < 4 && (
                  <button
                    type="button" onClick={() => onGuardar(true)}
                    className="text-xs font-medium px-4 py-2 rounded transition-colors"
                    style={{ border: '1px solid var(--morae-border)', color: 'var(--morae-terracota)' }}
                  >
                    Guardar borrador
                  </button>
                )}
                {wizardEtapa < 4 ? (
                  <button type="button" onClick={onAvanzar} className="btn-morae">Continuar →</button>
                ) : (
                  <button type="button" disabled={actionLoading} onClick={() => onGuardar(false)} className="btn-morae">
                    {actionLoading ? 'Guardando...' : '✓ Guardar receta'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: WizardDrawer v3 — editorial, lógica 100% preservada */