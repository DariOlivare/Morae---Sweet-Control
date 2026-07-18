/* [FILE]: src/features/analisis/components/SelectorRangoFechas.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — pills + custom date inputs, mismo patrón que TabsFiltroAlmacen.jsx
*/
import { RANGO_PRESETS } from '../constants';

export function SelectorRangoFechas({ preset, onPresetChange, customFechas, onCustomChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {RANGO_PRESETS.map(p => (
        <button
          key={p.value}
          type="button"
          onClick={() => onPresetChange(p.value)}
          className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
          style={preset === p.value
            ? { backgroundColor: 'var(--morae-vino)', color: 'white' }
            : { border: '1px solid var(--morae-border)', color: 'var(--morae-text-muted)' }
          }
        >
          {p.label}
        </button>
      ))}

      {preset === 'custom' && (
        <div className="flex items-center gap-2 ml-2">
          <input
            type="date"
            value={customFechas.desde}
            onChange={e => onCustomChange({ ...customFechas, desde: e.target.value })}
            max={new Date().toISOString().split('T')[0]}
            className="input-morae-box text-xs"
          />
          <span className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>hasta</span>
          <input
            type="date"
            value={customFechas.hasta}
            onChange={e => onCustomChange({ ...customFechas, hasta: e.target.value })}
            max={new Date().toISOString().split('T')[0]}
            className="input-morae-box text-xs"
          />
        </div>
      )}
    </div>
  );
}
/* [END OF MODIFICATION]: SelectorRangoFechas.jsx — nuevo componente */