/* [FILE]: src/features/produccion/components/Calculadora/SelectorReceta.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Fix compilación oxc
*/
import { useState, useMemo, useRef } from 'react';
import { Search, X } from 'lucide-react';

export default function SelectorReceta({
  recetas = [], recetaSeleccionada, cargando, stockInfo = [], onSeleccionar,
}) {
  const [busqueda, setBusqueda] = useState('');
  const cintaRef = useRef(null);

  const stockOk  = stockInfo.length > 0 && stockInfo.every(i => i.alcanza);
  const sinStock = stockInfo.length > 0 && stockInfo.some(i => !i.alcanza);

  const recetasFiltradas = useMemo(() =>
    recetas.filter(r => r.nombre.toLowerCase().includes(busqueda.toLowerCase())),
    [recetas, busqueda]
  );

  const scrollCinta = (dir) =>
    cintaRef.current?.scrollBy({ left: dir === 'left' ? -200 : 200, behavior: 'smooth' });

  if (cargando) return (
    <div className="card-morae p-5 animate-pulse">
      <div className="h-4 rounded w-32 mb-4" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
      <div className="flex gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="shrink-0" style={{ width: 168 }}>
            <div className="rounded" style={{ aspectRatio: '4/3', backgroundColor: 'var(--morae-border-soft)' }} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="card-morae p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>Seleccionar receta</h2>
        <span className="data-label-morae">{recetasFiltradas.length} disponibles</span>
      </div>

      <label className="relative block mb-4">
        <Search size={14} strokeWidth={1.8} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--morae-text-muted)' }} />
        <input
          type="text"
          placeholder="Buscar receta..."
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          className="input-morae-box w-full"
          style={{ paddingLeft: 32, paddingRight: busqueda ? 30 : 12 }}
        />
        {busqueda && (
          <button
            type="button"
            onClick={() => setBusqueda('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full opacity-60 hover:opacity-100 transition-opacity"
            style={{ color: 'var(--morae-text-muted)' }}
          >
            <X size={12} strokeWidth={2.2} />
          </button>
        )}
      </label>

      {recetasFiltradas.length === 0 ? (
        <p className="text-center py-6 text-sm" style={{ color: 'var(--morae-text-muted)' }}>No se encontraron recetas</p>
      ) : (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scrollCinta('left')}
            className="shrink-0 w-7 h-9 flex items-center justify-center rounded text-sm"
            style={{ border: '1px solid var(--morae-border)', color: 'var(--morae-text-muted)' }}
          >‹</button>

          <div ref={cintaRef} className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth flex-1 py-1 min-w-0">
            {recetasFiltradas.map(receta => {
              const seleccionada = recetaSeleccionada?.id === receta.id;
              const acento = receta.color_acento ?? 'var(--morae-terracota)';
              const tieneImagen = !!receta.imagen_url;

              return (
                <button
                  key={receta.id}
                  type="button"
                  onClick={() => onSeleccionar(receta)}
                  className="shrink-0 text-left rounded-md overflow-hidden transition-all duration-200 flex flex-col"
                  style={{
                    width: 168,
                    border: seleccionada ? `2px solid ${acento}` : '1px solid var(--morae-border-soft)',
                    backgroundColor: 'var(--morae-ivory)',
                  }}
                >
                  {/* Imagen / placeholder — bloque visual principal */}
                  <div className="w-full relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
                    {tieneImagen ? (
                      <img
                        src={receta.imagen_url}
                        alt={receta.nombre}
                        loading="lazy"
                        className="w-full h-full object-cover"
                        style={{ display: 'block' }}
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center"
                        style={{ background: `linear-gradient(135deg, ${acento}22 0%, var(--morae-champagne) 100%)` }}
                      >
                        <span className="text-4xl" style={{ opacity: 0.7 }}>{receta.icono || '🍰'}</span>
                      </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0" style={{ height: 3, backgroundColor: acento }} />
                  </div>

                  <div className="p-3 w-full">
                    <p className="text-sm font-medium leading-tight truncate" style={{ color: 'var(--morae-espresso)' }}>
                      {receta.nombre}
                    </p>
                    <p className="data-label-morae mt-1">
                      Base: {receta.cantidad_base} u. {receta.categoria ? `· ${receta.categoria}` : ''}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-semibold" style={{ color: 'var(--morae-terracota)' }}>
                        ${(receta.costo_por_unidad ?? 0).toLocaleString('es-CO', { maximumFractionDigits: 0 })} /u
                      </span>
                      {seleccionada && (
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: stockOk ? '#10B981' : sinStock ? '#EF4444' : '#D1D5DB' }}
                          title={stockOk ? 'Stock suficiente' : sinStock ? 'Stock insuficiente' : 'Calculando…'}
                        />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollCinta('right')}
            className="shrink-0 w-7 h-9 flex items-center justify-center rounded text-sm"
            style={{ border: '1px solid var(--morae-border)', color: 'var(--morae-text-muted)' }}
          >›</button>
        </div>
      )}
    </div>
  );
}
/* [END OF MODIFICATION]: SelectorReceta v3.4 — Removido comentario inválido */