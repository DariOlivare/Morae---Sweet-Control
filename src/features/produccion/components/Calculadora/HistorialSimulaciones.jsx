/* [FILE]: src/features/produccion/components/Calculadora/HistorialSimulaciones.jsx
   [ROLE_STATE]: Frontend Architect
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — lista compacta, estado vacío elegante
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Historial de simulaciones guardadas en localStorage.
 *    Permite recargar una simulación previa en la calculadora.
 *    Estado vacío decorativo cuando no hay simulaciones guardadas.
 *    No es un modal — vive en la columna izquierda del orquestador.
 * ------------------------------------------------------------
 */

export default function HistorialSimulaciones({ simulaciones = [], onRegistrar }) {
  if (simulaciones.length === 0) return (
    <div className="rounded-2xl border p-5 text-center"
         style={{ borderColor: 'rgba(193,130,118,0.2)', background: '#fff' }}>
      <span className="text-3xl block mb-2">🧮</span>
      <p className="text-sm font-medium" style={{ color: '#4A1521' }}>Sin simulaciones guardadas</p>
      <p className="text-xs mt-1" style={{ color: '#C18276' }}>
        Usa "Ver simulación detallada" para guardar cálculos de referencia
      </p>
    </div>
  );

  const fmt = (n) => `$${Number(n).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;

  const fmtFecha = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="rounded-2xl border overflow-hidden"
         style={{ borderColor: 'rgba(193,130,118,0.3)', background: '#fff' }}>

      {/* Header */}
      <div className="px-5 py-3 flex items-center justify-between"
           style={{ background: 'rgba(74,21,33,0.04)', borderBottom: '1px solid rgba(193,130,118,0.2)' }}>
        <h2 className="font-semibold text-sm" style={{ color: '#4A1521' }}>
          Simulaciones recientes
        </h2>
        <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(74,21,33,0.08)', color: '#4A1521' }}>
          {simulaciones.length}
        </span>
      </div>

      {/* Lista */}
      <div className="divide-y" style={{ divideColor: 'rgba(193,130,118,0.15)' }}>
        {simulaciones.map((sim) => (
          <div key={sim.id}
               className="px-5 py-3 flex items-center gap-3 hover:bg-[#FDFBF7] transition-colors">

            {/* Ícono receta */}
            <span className="text-xl shrink-0">{sim.icono ?? '🍰'}</span>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: '#4A1521' }}>
                {sim.recetaNombre}
              </p>
              <p className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>
                {sim.unidades} und · {fmt(sim.costoTotal)} costo · {fmt(sim.precioUnit)}/und
                {sim.margen != null && <span> · {sim.margen}% margen</span>}
              </p>
              <p className="text-xs" style={{ color: '#C18276' }}>{fmtFecha(sim.fecha)}</p>
            </div>

            {/* Botón recargar */}
            <button
              onClick={() => onRegistrar(sim)}
              className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all hover:opacity-80"
              style={{ borderColor: '#C18276', color: '#C18276' }}
              title="Recargar en calculadora"
            >
              Usar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* [END OF MODIFICATION]: HistorialSimulaciones — lista compacta de
   últimas N simulaciones desde localStorage con acción de recarga. */