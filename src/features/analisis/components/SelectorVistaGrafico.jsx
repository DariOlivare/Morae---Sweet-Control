/* [FILE]: src/features/analisis/components/SelectorVistaGrafico.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo componente, grupo de íconos tipo toggle
*/
import { BarChart3, TrendingUp, Table2 } from 'lucide-react';
import { VISTAS_GRAFICO } from '../constants';

const ICONOS = { barras: BarChart3, linea: TrendingUp, tabla: Table2 };

export function SelectorVistaGrafico({ vista, onVistaChange }) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-md" style={{ border: '1px solid var(--morae-border)' }}>
      {VISTAS_GRAFICO.map(v => {
        const Icon = ICONOS[v.value];
        const activa = vista === v.value;
        return (
          <button
            key={v.value}
            type="button"
            onClick={() => onVistaChange(v.value)}
            title={v.label}
            aria-label={v.label}
            aria-pressed={activa}
            className="p-1.5 rounded transition-colors"
            style={{
              backgroundColor: activa ? 'var(--morae-vino)' : 'transparent',
              color:           activa ? 'white' : 'var(--morae-text-muted)',
            }}
          >
            <Icon size={14} strokeWidth={1.8} />
          </button>
        );
      })}
    </div>
  );
}
/* [END OF MODIFICATION]: SelectorVistaGrafico.jsx — nuevo componente, sin estado propio */