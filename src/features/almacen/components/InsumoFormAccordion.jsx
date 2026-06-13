/* [FILE]: src/features/almacen/components/InsumoFormAccordion.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module almacen/components/InsumoFormAccordion
 * @description Formulario accordion inline para registro y edición de insumos.
 * Incluye cinta de íconos, vista previa en tiempo real y banners de alerta.
 * Recibe toda la lógica desde useInsumoForm — es puramente visual.
 *
 * @param {object}   props
 * @param {boolean}  props.isOpen
 * @param {object}   props.form
 * @param {Function} props.onInputChange
 * @param {Function} props.onIconoSelect   - (emoji) => void
 * @param {Function} props.onSubmit
 * @param {Function} props.onClose
 * @param {object|null}  props.typoSugerencia
 * @param {Function} props.onDismissTypo
 * @param {boolean}  props.actionLoading
 */
import { useRef } from 'react';
import { ICONOS_CINTA, ICONO_CATEGORIA_MAP, CATEGORIAS, UNIDADES_MEDIDA } from '../constants';

export function InsumoFormAccordion({
  isOpen,
  form,
  onInputChange,
  onIconoSelect,
  onSubmit,
  onClose,
  typoSugerencia,
  onDismissTypo,
  actionLoading,
}) {
  const cintaIconosRef = useRef(null);
  const scrollCinta = (dir) =>
    cintaIconosRef.current?.scrollBy({ left: dir === 'left' ? -120 : 120, behavior: 'smooth' });

  // Barra de completitud
  const camposLlenos = [
    form.nombre.trim().length >= 3,
    form.cantidad_comprada && parseFloat(form.cantidad_comprada) > 0,
    form.costo_total && parseFloat(form.costo_total) > 0,
  ].filter(Boolean).length;
  const completitud = Math.round((camposLlenos / 3) * 100);

  return (
    <div id="form-insumo-anchor" className="mb-6">
      <div
        className="overflow-hidden transition-all duration-500 ease-out"
        style={{ maxHeight: isOpen ? '900px' : '0px', opacity: isOpen ? 1 : 0 }}
      >
        <div className="bg-white rounded-2xl border border-[#C18276]/20 shadow-sm">

          {/* Cabecera */}
          <div className="px-6 pt-5 pb-4 border-b border-[#C18276]/10 bg-[#F9F6F0]/40 flex justify-between items-center rounded-t-2xl">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#4A1521]">
                {form.id ? 'Modificar Ficha de Insumo' : 'Ingresar Nuevo Insumo'}
              </h3>
              <p className="text-[11px] text-[#C18276] mt-0.5 font-medium">
                {form.id
                  ? 'Solo nombre, ícono y unidad son editables en esta ficha.'
                  : 'Completa los datos del nuevo ingrediente para el almacén boutique.'}
              </p>
            </div>
            <button type="button" onClick={onClose}
              className="text-xl font-bold text-[#C18276] hover:text-[#4A1521] transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#C18276]/10">
              &times;
            </button>
          </div>

          {/* Cuerpo — 2 columnas */}
          <form onSubmit={onSubmit} className="p-6">
            <div className="flex flex-col lg:flex-row gap-6">

              {/* COLUMNA IZQUIERDA */}
              <div className="flex-1 space-y-4">

                {/* Banner anti-typos */}
                {typoSugerencia && (
                  <div className="p-3 bg-[#4A1521]/5 border border-[#C18276]/30 rounded-xl text-xs flex justify-between items-center">
                    <div>
                      <p className="text-[#4A1521] font-semibold">
                        ¿Te referías a <span className="underline font-bold">{typoSugerencia.nombre}</span>?{' '}
                        <span className="text-[#C18276] font-normal">({typoSugerencia.score}% similitud)</span>
                      </p>
                      <p className="text-[10px] text-[#C18276]/70 mt-0.5">Verifica que no estés registrando un duplicado.</p>
                    </div>
                    <button type="button" onClick={onDismissTypo}
                      className="text-[#C18276] hover:text-[#4A1521] ml-3 text-base font-bold flex-shrink-0">×</button>
                  </div>
                )}

                {/* Banner discordancia ícono/categoría */}
                {form._categoriaWarning && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs flex justify-between items-center">
                    <div>
                      <p className="text-amber-700 font-semibold">
                        {form.icono} suele clasificarse en{' '}
                        <span className="font-bold text-amber-800">{ICONO_CATEGORIA_MAP[form.icono]}</span>
                        , no en <span className="font-bold text-amber-800">{form.categoria}</span>.
                      </p>
                      <p className="text-[10px] text-amber-600/70 mt-0.5">Puedes continuar si es intencional.</p>
                    </div>
                    <button type="button"
                      onClick={() => onInputChange({ target: { name: 'categoria', value: ICONO_CATEGORIA_MAP[form.icono] } })}
                      className="px-2 py-1 bg-amber-600 text-white text-[10px] rounded font-medium hover:bg-amber-700 flex-shrink-0 ml-3">
                      Corregir
                    </button>
                  </div>
                )}

                {/* Cinta de íconos */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-2">
                    Ícono — <span className="font-normal normal-case">seleccionado: {form.icono}</span>
                  </label>
                  <div className="relative flex items-center gap-1">
                    <button type="button" onClick={() => scrollCinta('left')}
                      className="flex-shrink-0 w-7 h-9 flex items-center justify-center bg-white border border-[#C18276]/20 rounded-lg text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-xs shadow-sm">‹</button>
                    <div ref={cintaIconosRef}
                      className="flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth"
                      style={{ scrollbarWidth: 'none', width: '500px' }}>
                      {ICONOS_CINTA.map(({ emoji, label }) => (
                        <button key={emoji} type="button" title={label}
                          onClick={() => onIconoSelect(emoji)}
                          className={`flex-shrink-0 w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all duration-200 border-2 ${
                            form.icono === emoji
                              ? 'bg-[#4A1521] border-[#4A1521] shadow-md scale-110'
                              : 'bg-[#F9F6F0] border-transparent hover:border-[#C18276]/40 hover:bg-white'
                          }`}>{emoji}</button>
                      ))}
                    </div>
                    <button type="button" onClick={() => scrollCinta('right')}
                      className="flex-shrink-0 w-7 h-9 flex items-center justify-center bg-white border border-[#C18276]/20 rounded-lg text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-xs shadow-sm">›</button>
                  </div>
                </div>

                {/* Nombre */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Nombre del Insumo</label>
                  <input type="text" name="nombre" required maxLength={80}
                    autoComplete="off" autoCorrect="off" spellCheck="false"
                    value={form.nombre} onChange={onInputChange}
                    placeholder="Ej. Leche Condensada Premium"
                    className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl px-3 py-2 text-sm text-[#4A1521] focus:outline-none focus:border-[#4A1521]"
                  />
                </div>

                {/* Categoría + Unidad */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Categoría</label>
                    <select name="categoria" value={form.categoria} onChange={onInputChange}
                      className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl p-2 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521]">
                      {CATEGORIAS.filter(c => c !== 'Todos').map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Unidad de Medida</label>
                    <select name="unidad_medida" value={form.unidad_medida} onChange={onInputChange}
                      className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl p-2 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521]">
                      {UNIDADES_MEDIDA.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                {/* Cantidad + Costo */}
                <div className="grid grid-cols-2 gap-3 p-3 bg-[#F9F6F0]/50 rounded-xl border border-[#C18276]/10">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">
                      Cantidad Comprada {form.unidad_medida ? `(${form.unidad_medida})` : ''}
                    </label>
                    <input type="number" name="cantidad_comprada" step="any" min="0.001" max="999999"
                      required disabled={!!form.id}
                      value={form.cantidad_comprada} onChange={onInputChange}
                      onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                      placeholder="Ej. 1000"
                      className="w-full bg-white border border-[#C18276]/20 rounded-lg px-3 py-1.5 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521] disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Costo Total ($)</label>
                    <input type="number" name="costo_total" step="any" min="1" max="99999999"
                      required disabled={!!form.id}
                      value={form.costo_total} onChange={onInputChange}
                      onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                      placeholder="Ej. 15000"
                      className="w-full bg-white border border-[#C18276]/20 rounded-lg px-3 py-1.5 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521] disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex justify-end gap-2 pt-3 border-t border-[#C18276]/10">
                  <button type="button" onClick={onClose}
                    className="px-4 py-2 text-xs font-medium bg-[#F9F6F0] text-[#4A1521] rounded-xl hover:bg-[#C18276]/10 transition-all">
                    Cancelar
                  </button>
                  <button type="submit" disabled={actionLoading}
                    className="px-4 py-2 text-xs font-medium bg-[#4A1521] text-white rounded-xl hover:bg-[#5c1f2e] transition-all shadow-sm disabled:opacity-60">
                    {actionLoading ? 'Procesando...' : 'Guardar Ficha'}
                  </button>
                </div>
              </div>

              {/* COLUMNA DERECHA — Vista previa */}
              <div className="lg:w-64 flex-shrink-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-3">Vista Previa</p>
                <div className="bg-[#F9F6F0] rounded-2xl border border-[#C18276]/20 p-4 shadow-sm flex flex-col justify-between min-h-[200px]">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl p-2 bg-white rounded-xl shadow-sm">{form.icono || '🍮'}</span>
                      <div>
                        <h4 className="font-serif font-bold text-sm text-[#4A1521] leading-tight">
                          {form.nombre.trim() || <span className="text-[#C18276]/50 font-normal italic">Nombre del insumo</span>}
                        </h4>
                        <span className="inline-block px-2 py-0.5 bg-[#C18276]/10 text-[#C18276] rounded text-[10px] font-semibold mt-0.5">
                          {form.categoria || 'Categoría'}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 bg-white/70 p-2.5 rounded-xl border border-[#C18276]/10">
                      <div>
                        <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]">Disponible</p>
                        <p className="text-[11px] font-bold text-[#4A1521] mt-0.5">
                          {form.cantidad_comprada
                            ? `${parseFloat(form.cantidad_comprada).toLocaleString('es-CO')} ${form.unidad_medida}`
                            : <span className="text-[#C18276]/40 font-normal">—</span>}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]">Inversión</p>
                        <p className="text-[11px] font-bold text-[#4A1521] mt-0.5">
                          {form.costo_total
                            ? `$${parseFloat(form.costo_total).toLocaleString('es-CO')}`
                            : <span className="text-[#C18276]/40 font-normal">—</span>}
                        </p>
                      </div>
                      <div className="col-span-2 pt-1.5 border-t border-[#C18276]/10 mt-0.5">
                        <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]">Costo Unitario</p>
                        <p className="text-[11px] font-semibold text-[#4A1521] mt-0.5">
                          {form.cantidad_comprada && form.costo_total && parseFloat(form.cantidad_comprada) > 0
                            ? `$${(parseFloat(form.costo_total) / parseFloat(form.cantidad_comprada)).toLocaleString('es-CO', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} / ${form.unidad_medida}`
                            : <span className="text-[#C18276]/40 font-normal">—</span>}
                        </p>
                      </div>
                    </div>
                  </div>
                  {/* Barra de completitud */}
                  <div className="mt-3 pt-2.5 border-t border-[#C18276]/10">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]">Completitud</p>
                      <p className="text-[9px] font-bold text-[#4A1521]">{completitud}%</p>
                    </div>
                    <div className="w-full h-1 bg-[#C18276]/15 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${completitud}%`, backgroundColor: completitud === 100 ? '#4A1521' : '#C18276' }} />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: InsumoFormAccordion — formulario visual desacoplado */