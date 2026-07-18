/* [FILE]: src/features/recetario/components/SimularModal.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-MODULARIZACIÓN 2ª ronda: 299 → orquestador + 3 archivos nuevos
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Refactor estructural — SimularModal.jsx pasó de
 *    299 líneas a este orquestador. Los cálculos financieros de
 *    proyección viven en calcularProyeccionVenta (proyeccionVenta.js,
 *    testeada), y cada tab pasa a su propio componente
 *    (TabVerReceta.jsx / TabSimularEscala.jsx). El orquestador conserva
 *    los 2 useState (tabActiva, margenGanancia), el header, la
 *    navegación de tabs con underline animado, y el footer. Cero
 *    cambios de comportamiento observable.
 * ------------------------------------------------------------
 */
import { useState } from 'react';
import { X } from 'lucide-react';
import { PRESENTACIONES } from '../constants';
import { calcularProyeccionVenta } from '../utils/proyeccionVenta';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';
import { TabVerReceta } from './TabVerReceta';
import { TabSimularEscala } from './TabSimularEscala';

export function SimularModal({
  receta, cantidadSim, resultadoSim, simLoading,
  ingredientesBase = [],
  onCantidadChange, onSimular, onClose,
}) {
  const [tabActiva, setTabActiva] = useState('ver');
  const [margenGanancia, setMargenGanancia] = useState(30);
  const { containerRef, titleId } = useModalAccesible(!!receta, onClose);

  if (!receta) return null;

  const presentacion       = PRESENTACIONES.find(p => p.value === receta.tipo_presentacion);
  const costoUnitarioBase  = parseFloat(receta.costo_por_unidad || 0);
  const costoProyectado    = resultadoSim ? parseFloat(resultadoSim.costo_total_proyectado || 0) : 0;
  const cantidadNum        = parseFloat(cantidadSim) || 0;

  const {
    precioVentaUnitario, gananciaPorUnidad,
    precioVentaTotal, gananciaTotalProyec,
  } = calcularProyeccionVenta({ costoUnitarioBase, margenGanancia, cantidadNum });

  const TABS = [
    { id: 'ver',     label: 'Ver receta' },
    { id: 'simular', label: 'Simular escala' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.30)' }}
      onClick={onClose}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="card-morae w-full max-w-lg morae-scale-up"
        onClick={e => e.stopPropagation()}
      >

        {/* Header */}
        <div
          className="flex justify-between items-center p-5 border-b"
          style={{ borderColor: 'var(--morae-border-soft)' }}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{receta.icono}</span>
            <div>
              <h3 className="font-serif text-xl leading-tight" style={{ color: 'var(--morae-espresso)' }}>
                {receta.nombre}
              </h3>
              <p className="data-label-morae mt-0.5">
                Base: {receta.cantidad_base} u. · {receta.categoria}
                {presentacion && ` · ${presentacion.label}`}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ color: 'var(--morae-text-muted)' }}>
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        {/* Tabs underline */}
        <div className="flex gap-6 px-5" style={{ borderBottom: '1px solid var(--morae-border)' }}>
          {TABS.map(tab => {
            const activa = tabActiva === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTabActiva(tab.id)}
                className="relative py-3 text-xs font-medium uppercase tracking-wider transition-colors"
                style={{ color: activa ? 'var(--morae-espresso)' : 'var(--morae-text-muted)' }}
              >
                {tab.label}
                <span
                  className="absolute left-0 right-0 transition-transform duration-300"
                  style={{
                    bottom: -1, height: 1,
                    backgroundColor: 'var(--morae-espresso)',
                    transform: activa ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'left',
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Cuerpo — delega a la tab activa */}
        <div className="p-5 max-h-[60vh] overflow-y-auto no-scrollbar space-y-4">
          {tabActiva === 'ver' && (
            <TabVerReceta
              receta={receta}
              presentacion={presentacion}
              costoUnitarioBase={costoUnitarioBase}
              ingredientesBase={ingredientesBase}
            />
          )}

          {tabActiva === 'simular' && (
            <TabSimularEscala
              receta={receta}
              cantidadSim={cantidadSim}
              onCantidadChange={onCantidadChange}
              onSimular={onSimular}
              simLoading={simLoading}
              margenGanancia={margenGanancia}
              setMargenGanancia={setMargenGanancia}
              precioVentaUnitario={precioVentaUnitario}
              gananciaPorUnidad={gananciaPorUnidad}
              resultadoSim={resultadoSim}
              costoProyectado={costoProyectado}
              cantidadNum={cantidadNum}
              precioVentaTotal={precioVentaTotal}
              gananciaTotalProyec={gananciaTotalProyec}
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end p-4 border-t" style={{ borderColor: 'var(--morae-border-soft)' }}>
          <button type="button" onClick={onClose} className="btn-morae">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: SimularModal.jsx v4 — 299 → ~140 líneas.
   TabVerReceta.jsx, TabSimularEscala.jsx y calcularProyeccionVenta
   (testeada en proyeccionVenta.test.js) extraídos. Mismo contrato de
   props exacto hacia Recetas.jsx — cero cambios ahí. */