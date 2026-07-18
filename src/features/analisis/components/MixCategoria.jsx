/* [FILE]: src/features/analisis/components/MixCategoria.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — cierre de backlog UX #1: click en categoría filtra el dashboard completo
*/
import { colorPorCategoria } from '../utils/colorPorCategoria';

export function MixCategoria({ mix = [], categoriaActiva, onSeleccionarCategoria, loading }) {
  if (categoriaActiva && categoriaActiva !== 'Todos') return null;

  if (loading) return (
    <div className="card-morae p-5 animate-pulse" style={{ height: 240 }} />
  );

  if (mix.length === 0) return (
    <div className="card-morae p-5 flex items-center justify-center" style={{ height: 240 }}>
      <p className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>Sin datos en este rango.</p>
    </div>
  );

  return (
    <div className="card-morae p-5 morae-enter morae-enter-delay-2">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>Mix por categoría</h2>
        {onSeleccionarCategoria && (
          <span className="text-xs" style={{ color: 'var(--morae-text-soft)' }}>Clic para filtrar</span>
        )}
      </div>
      <div className="space-y-3">
        {mix.map((item, index) => {
          const color = colorPorCategoria(item.categoria);
          const Wrapper = onSeleccionarCategoria ? 'button' : 'div';
          return (
            <Wrapper
              key={item.categoria}
              type={onSeleccionarCategoria ? 'button' : undefined}
              onClick={onSeleccionarCategoria ? () => onSeleccionarCategoria(item.categoria) : undefined}
              aria-label={onSeleccionarCategoria ? `Filtrar dashboard por ${item.categoria}` : undefined}
              className={`w-full text-left ${onSeleccionarCategoria ? 'group cursor-pointer' : ''}`}
            >
              <div className="flex justify-between items-baseline mb-1">
                <span className="flex items-center gap-1.5 text-sm font-medium" style={{ color: 'var(--morae-espresso)' }}>
                  <span aria-hidden="true" className="inline-block rounded-full" style={{ width: 7, height: 7, backgroundColor: color }} />
                  <span className={onSeleccionarCategoria ? 'group-hover:underline' : ''}>{item.categoria}</span>
                </span>
                <span className="text-sm font-semibold" style={{ color }}>{item.porcentaje}%</span>
              </div>
              <div
                className={`h-1.5 rounded-full overflow-hidden ${onSeleccionarCategoria ? 'transition-transform group-hover:scale-y-150' : ''}`}
                style={{ backgroundColor: 'var(--morae-border-soft)' }}
              >
                <div
                  className="h-full rounded-full transition-all ease-out"
                  style={{
                    width:            `${item.porcentaje}%`,
                    backgroundColor:  color,
                    transitionDuration: '700ms',
                    transitionDelay:  `${index * 80}ms`,
                  }}
                />
              </div>
            </Wrapper>
          );
        })}
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: agrega onSeleccionarCategoria (prop opcional —
   sin ella, el componente se comporta EXACTAMENTE igual que antes, no
   clickable). Wrapper condicional button/div evita anidar <button> con
   comportamiento de focus/hover cuando no hay callback. */