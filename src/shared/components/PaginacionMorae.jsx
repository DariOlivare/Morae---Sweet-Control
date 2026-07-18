/* [FILE]: src/shared/components/PaginacionMorae.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — componente nuevo, controles Anterior/Siguiente + indicador
*/
/**
 * @module shared/components/PaginacionMorae
 * @description Controles de paginación genéricos — Anterior/Siguiente
 * + "Página X de Y" + total de registros. Sin lógica de fetch; el
 * padre decide qué hacer al cambiar de página.
 *
 * @param {object}   props
 * @param {number}   props.pagina         - página actual (1-indexed)
 * @param {number}   props.tamanoPagina
 * @param {number}   props.total          - total de registros que matchean el filtro actual
 * @param {Function} props.onCambiarPagina - (nuevaPagina: number) => void
 * @param {boolean}  [props.loading=false] - deshabilita botones durante fetch
 */
export function PaginacionMorae({ pagina, tamanoPagina, total, onCambiarPagina, loading = false }) {
  const totalPaginas = Math.max(1, Math.ceil(total / tamanoPagina));
  const esPrimera    = pagina <= 1;
  const esUltima     = pagina >= totalPaginas;

  if (total === 0) return null;

  const desde = (pagina - 1) * tamanoPagina + 1;
  const hasta = Math.min(pagina * tamanoPagina, total);

  return (
    <nav
      className="flex items-center justify-between gap-4 px-6 py-4 sm:px-10 lg:px-14"
      aria-label="Paginación"
    >
      <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>
        Mostrando <strong>{desde}–{hasta}</strong> de <strong>{total}</strong>
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={esPrimera || loading}
          onClick={() => onCambiarPagina(pagina - 1)}
          className="btn-morae-ghost px-3 py-1.5 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ border: '1px solid var(--morae-border)' }}
        >
          ← Anterior
        </button>

        <span className="data-label-morae">
          Página {pagina} de {totalPaginas}
        </span>

        <button
          type="button"
          disabled={esUltima || loading}
          onClick={() => onCambiarPagina(pagina + 1)}
          className="btn-morae-ghost px-3 py-1.5 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ border: '1px solid var(--morae-border)' }}
        >
          Siguiente →
        </button>
      </div>
    </nav>
  );
}
/* [END OF MODIFICATION]: PaginacionMorae.jsx — componente genérico,
   reutilizable para Recetas/Producción sin cambios (recibe todo por
   props explícitas, sin acoplarse al feature Almacén). */