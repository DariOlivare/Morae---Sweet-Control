/* [FILE]: src/features/produccion/components/Produccion/FiltrosProduccion.jsx
   [ROLE_STATE]: Frontend Architect
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — filtros tipo pill con contadores en vivo
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Filtros horizontales scrolleables tipo pill.
 *    Calcula contadores por estado desde el array completo de lotes.
 *    Badge en rojo para vencidos — atención visual inmediata.
 * ------------------------------------------------------------
 */

import { FILTROS_LOTE } from '../../constants';

export default function FiltrosProduccion({ filtroActivo, onChange, lotes = [] }) {
  const contadores = lotes.reduce((acc, l) => {
    acc[l.estado] = (acc[l.estado] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
      {FILTROS_LOTE.map(filtro => {
        const activo  = filtroActivo === filtro.value;
        const count   = filtro.value === 'todos'
          ? lotes.length
          : (contadores[filtro.value] ?? 0);
        const esVencido = filtro.value === 'vencido';

        return (
          <button
            key={filtro.value}
            onClick={() => onChange(filtro.value)}
            className="shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full
                       text-sm font-medium border transition-all duration-200"
            style={activo
              ? { background: '#4A1521', color: '#FDFBF7', borderColor: '#4A1521' }
              : { background: '#fff', color: '#4A1521', borderColor: 'rgba(193,130,118,0.35)' }
            }
          >
            {filtro.label}
            {count > 0 && (
              <span className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                    style={{
                      background: activo
                        ? 'rgba(255,255,255,0.2)'
                        : esVencido && count > 0
                          ? '#EF4444'
                          : 'rgba(74,21,33,0.1)',
                      color: activo ? '#fff' : esVencido && count > 0 ? '#fff' : '#4A1521',
                    }}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* [END OF MODIFICATION]: FiltrosProduccion — pills scrolleables con
   contadores en vivo calculados desde el array de lotes. */