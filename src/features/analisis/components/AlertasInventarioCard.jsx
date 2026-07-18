/* [FILE]: src/features/analisis/components/AlertasInventarioCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — reutiliza los mismos campos ya vistos en useInsumos.js/KpisAlmacen.jsx
*/
/**
 * ⚠️ VERIFICAR: los nombres de campo asumidos aquí (total_alertas,
 * total_agotados, insumos_alerta) son los mismos que consume
 * KpisAlmacen.jsx desde metricas de useInsumos.js. Si
 * obtener_metricas_almacen() real usa otros nombres, ajustar solo
 * este componente — el resto del dashboard no depende de esta forma.
 */
export function AlertasInventarioCard({ alertas, loading }) {
  if (loading) return (
    <div className="card-morae p-5 animate-pulse" style={{ height: 140 }} />
  );

  const totalAlertas  = alertas?.total_alertas ?? 0;
  const totalAgotados = alertas?.total_agotados ?? 0;

  return (
    <div className="card-morae p-5">
      <h2 className="font-serif text-lg mb-4" style={{ color: 'var(--morae-espresso)' }}>
        Estado actual del almacén
      </h2>
      <p className="text-xs mb-4" style={{ color: 'var(--morae-text-muted)' }}>
        Independiente del rango seleccionado — siempre en tiempo real.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 rounded-md" style={{ backgroundColor: totalAgotados > 0 ? 'var(--morae-error-bg)' : 'var(--morae-champagne)' }}>
          <p className="data-label-morae">Agotados</p>
          <p className="font-serif text-2xl mt-1" style={{ color: totalAgotados > 0 ? 'var(--morae-error-text)' : 'var(--morae-espresso)' }}>
            {totalAgotados}
          </p>
        </div>
        <div className="p-3 rounded-md" style={{ backgroundColor: totalAlertas > 0 ? 'var(--morae-warning-bg)' : 'var(--morae-champagne)' }}>
          <p className="data-label-morae">Por revisar</p>
          <p className="font-serif text-2xl mt-1" style={{ color: totalAlertas > 0 ? 'var(--morae-warning-text)' : 'var(--morae-espresso)' }}>
            {totalAlertas}
          </p>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: AlertasInventarioCard.jsx — nuevo componente */