/* [FILE]: src/features/almacen/components/AccionesInsumoCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoCard.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module almacen/components/AccionesInsumoCard
 * @description Overlay de acciones en hover — 4 botones (Historial,
 * Editar/Revisar según alerta, Nueva compra si puedeComprar, Borrar
 * solo admin), cada uno envuelto en TooltipMorae. Extraído de
 * InsumoCardBase. `onEliminar` dispara la apertura del modal de
 * confirmación en el padre (setConfirmOpen) — el modal en sí sigue
 * viviendo en InsumoCard.jsx, fuera de este overlay, porque no debe
 * desaparecer al dejar de hacer hover sobre la card.
 *
 * @param {object}   props
 * @param {object}   props.insumo
 * @param {string}   props.userRole
 * @param {boolean}  props.alerta
 * @param {boolean}  props.puedeRevisar
 * @param {boolean}  props.puedeComprar
 * @param {boolean}  props.actionLoading
 * @param {Function} props.onEdit
 * @param {Function} props.onHistorial
 * @param {Function} props.onRevision
 * @param {Function} props.onNuevaCompra
 * @param {Function} props.onEliminar - abre el modal de confirmación (setConfirmOpen(true))
 */
import { Clock, Pencil, RefreshCw, ShoppingCart, Trash2, Wrench } from 'lucide-react';
import { TooltipMorae } from '@/shared/components/TooltipMorae';

const ESTILO_CIRCULO = {
  width: 28,
  height: 28,
  borderRadius: '9999px',
  backgroundColor: 'rgba(42,27,20,0.45)', // vino/espresso semitransparente — contraste garantizado sobre cualquier imagen
  backdropFilter: 'blur(2px)',
};

export function AccionesInsumoCard({
  insumo, userRole, alerta,
  puedeRevisar, puedeComprar, puedeCorregirCosto, actionLoading,
  onEdit, onHistorial, onRevision, onNuevaCompra, onCorregirCosto, onEliminar,
}) {
  return (
    <div
      className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1.5 p-2
                 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      style={{ background: 'linear-gradient(to top, rgba(42,27,20,0.35) 0%, transparent 100%)' }}
    >
      <TooltipMorae texto="Historial">
        <button
          type="button"
          onClick={() => onHistorial(insumo.id, insumo.nombre)}
          title="Historial"
          className="flex items-center justify-center transition-transform hover:scale-110"
          style={{ ...ESTILO_CIRCULO, color: 'white' }}
        >
          <Clock size={14} strokeWidth={1.8} />
        </button>
      </TooltipMorae>

      {alerta && puedeRevisar ? (
        <TooltipMorae texto="Revisar">
          <button
            type="button"
            onClick={() => onRevision(insumo)}
            title="Revisar"
            className="flex items-center justify-center transition-transform hover:scale-110"
            style={{ ...ESTILO_CIRCULO, color: 'white' }}
          >
            <RefreshCw size={14} strokeWidth={1.8} />
          </button>
        </TooltipMorae>
      ) : !alerta ? (
        <TooltipMorae texto="Editar/Actualizar">
          <button
            type="button"
            onClick={() => onEdit(insumo)}
            title="Editar/Actualizar"
            className="flex items-center justify-center transition-transform hover:scale-110"
            style={{ ...ESTILO_CIRCULO, color: 'white' }}
          >
            <Pencil size={14} strokeWidth={1.8} />
          </button>
        </TooltipMorae>
      ) : null}

      {puedeComprar && (
        <TooltipMorae texto="Nueva compra">
          <button
            type="button"
            onClick={() => onNuevaCompra(insumo)}
            title="Nueva compra"
            className="flex items-center justify-center transition-transform hover:scale-110"
            style={{ ...ESTILO_CIRCULO, color: 'white' }}
          >
            <ShoppingCart size={14} strokeWidth={1.8} />
          </button>
        </TooltipMorae>
      )}

      {puedeCorregirCosto && (
        <TooltipMorae texto="Corregir costo">
          <button
            type="button"
            onClick={() => onCorregirCosto(insumo)}
            title="Corregir costo"
            className="flex items-center justify-center transition-transform hover:scale-110"
            style={{ ...ESTILO_CIRCULO, color: 'white' }}
          >
            <Wrench size={14} strokeWidth={1.8} />
          </button>
        </TooltipMorae>
      )}

      {userRole === 'admin' && (
        <TooltipMorae texto="Borrar">
          <button
            type="button"
            disabled={actionLoading}
            onClick={onEliminar}
            title="Borrar"
            className="flex items-center justify-center transition-transform hover:scale-110"
            style={{ ...ESTILO_CIRCULO, color: '#fca5a5' }}
          >
            <Trash2 size={14} strokeWidth={1.8} />
          </button>
        </TooltipMorae>
      )}
    </div>
  );
}
/* [END OF MODIFICATION]: AccionesInsumoCard.jsx v2 — restaura el
   círculo de fondo semitransparente (rgba(42,27,20,0.45) + blur sutil)
   por botón, perdido en la 2ª ronda de modularización. Contraste
   garantizado sobre cualquier imagen de fondo, clara u oscura.
   Incluye también el botón "Corregir costo" agregado en el turno
   anterior. Mismo comportamiento de condiciones (alerta/puedeRevisar/
   puedeComprar/puedeCorregirCosto/admin) sin cambios. */