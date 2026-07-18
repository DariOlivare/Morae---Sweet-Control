/* [FILE]: src/features/analisis/components/FiltroCategoria.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — reutiliza CATEGORIAS_RECETA existente, sin duplicar catálogo
*/
import { CATEGORIAS_RECETA } from '@/features/recetario';

export function FiltroCategoria({ categoria, onCategoriaChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {CATEGORIAS_RECETA.map(cat => (
        <button
          key={cat}
          type="button"
          onClick={() => onCategoriaChange(cat)}
          className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
          style={categoria === cat
            ? { backgroundColor: 'var(--morae-terracota)', color: 'white' }
            : { border: '1px solid var(--morae-border)', color: 'var(--morae-text-muted)' }
          }
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
/* [END OF MODIFICATION]: FiltroCategoria.jsx — nuevo componente, reutiliza CATEGORIAS_RECETA del feature recetario */