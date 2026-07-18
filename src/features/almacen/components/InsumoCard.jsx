/* [FILE]: src/features/almacen/components/InsumoCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-MODULARIZACIÓN 2ª ronda (CIERRE): 276 → orquestador + 4 archivos nuevos
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Refactor estructural — InsumoCard.jsx pasó de 276
 *    líneas a este orquestador. El bloque imagen/placeholder/badges
 *    vive en ImagenInsumoCard.jsx (con imgError internalizado), el
 *    overlay de acciones en AccionesInsumoCard.jsx, y el cálculo de
 *    costo unitario en calcularCostoUnitarioInsumo (testeado). El
 *    orquestador conserva el <article> raíz, confirmOpen (el modal de
 *    confirmación debe sobrevivir aunque el mouse salga de la card),
 *    el bloque de contenido (nombre/costo/categoría/datos
 *    financieros), y el ModalConfirmacion. Cero cambios de
 *    comportamiento observable — mismo contrato de props hacia
 *    GridInsumos.jsx.
 *
 *    Con este archivo se CIERRA la 2ª ronda de DT-MODULARIZACIÓN: los
 *    7 candidatos originales quedaron resueltos (6 modularizados +
 *    InsumoFormAccordion.jsx eliminado por ser código muerto).
 * ------------------------------------------------------------
 */
import { memo, useState } from 'react';
import { ModalConfirmacion } from '@/shared/components/ModalConfirmacion';
import { ROLES_PUEDEN_REVISAR, ROLES_EDITAN_FINANCIEROS, ROLES_CORRIGEN_COSTO } from '../constants';
import { calcularCostoUnitarioInsumo } from '../utils/costoUnitarioInsumo';
import { ImagenInsumoCard } from './ImagenInsumoCard';
import { AccionesInsumoCard } from './AccionesInsumoCard';

/**
 * @param {object}  props
 * @param {object}  props.insumo
 * @param {string}  props.userRole
 * @param {boolean} props.alerta
 * @param {boolean} props.actionLoading
 * @param {Function} props.onEdit
 * @param {Function} props.onHistorial
 * @param {Function} props.onRevision
 * @param {Function} props.onDelete
 */
function InsumoCardBase({
  insumo,
  userRole,
  alerta,
  actionLoading,
  onEdit,
  onHistorial,
  onRevision,
  onDelete,
  onNuevaCompra,
  onCorregirCosto,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const puedeRevisar = ROLES_PUEDEN_REVISAR.includes(userRole);
  const puedeComprar = ROLES_EDITAN_FINANCIEROS.includes(userRole);
  const puedeCorregirCosto = ROLES_CORRIGEN_COSTO.includes(userRole);

  const costoUnitario = calcularCostoUnitarioInsumo(insumo);
  const agotado       = insumo.cantidad_comprada <= 0;

  return (
    <>
      <article className="group card-morae cursor-default morae-enter">

        <div className="relative">
          <ImagenInsumoCard insumo={insumo} alerta={alerta} agotado={agotado} />
          <div className="absolute inset-0">
            <AccionesInsumoCard
              insumo={insumo}
              userRole={userRole}
              alerta={alerta}
              puedeRevisar={puedeRevisar}
              puedeComprar={puedeComprar}
              puedeCorregirCosto={puedeCorregirCosto}
              actionLoading={actionLoading}
              onEdit={onEdit}
              onHistorial={onHistorial}
              onRevision={onRevision}
              onNuevaCompra={onNuevaCompra}
              onCorregirCosto={onCorregirCosto}
              onEliminar={() => setConfirmOpen(true)}
            />
          </div>
        </div>

        {/* ── Contenido ────────────────────────────────────── */}
        <div className="px-4 pt-4 pb-5">

          {/* Nombre + costo unitario */}
          <div
            className="flex items-start justify-between gap-3 mb-1"
            style={{ minHeight: 58 }}
          >
            <h2
              className="font-serif text-xl leading-tight transition-colors duration-200
                        group-hover:text-[var(--morae-terracota)] line-clamp-2"
              title={insumo.nombre}
              style={{ color: 'var(--morae-espresso)' }}
            >
              {insumo.nombre}
            </h2>
            <span
              className="font-serif text-base shrink-0 mt-0.5 whitespace-nowrap"
              style={{ color: 'var(--morae-espresso)' }}
            >
              ${costoUnitario.toLocaleString('es-CO', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          {/* Origen: categoría · unidad */}
          <p className="data-label-morae mb-4">
            {insumo.categoria} · {insumo.unidad_medida}
          </p>

          {/* Datos financieros */}
          <div
            className="grid grid-cols-2 pt-4"
            style={{ borderTop: '1px solid var(--morae-border-soft)' }}
          >
            <div>
              <p className="data-label-morae">Disponible</p>
              <p
                className="mt-1 text-sm font-medium"
                style={{ color: 'var(--morae-espresso)' }}
              >
                {insumo.cantidad_comprada.toLocaleString('es-CO')} {insumo.unidad_medida}
              </p>
            </div>
            <div className="text-right">
              <p className="data-label-morae">Inversión</p>
              <p
                className="mt-1 text-sm font-medium"
                style={{ color: 'var(--morae-espresso)' }}
              >
                ${insumo.costo_total.toLocaleString('es-CO', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>
        </div>
      </article>

      <ModalConfirmacion
        isOpen={confirmOpen}
        titulo="Borrar insumo"
        mensaje={`¿Confirmas la baja de "${insumo.nombre}"? El historial de trazabilidad se conservará intacto.`}
        labelConfirmar="Borrar"
        variante="danger"
        loading={actionLoading}
        onConfirmar={() => { setConfirmOpen(false); onDelete(insumo.id, insumo.nombre); }}
        onCancelar={() => setConfirmOpen(false)}
      />
    </>
  );
}

export const InsumoCard = memo(InsumoCardBase);
/* [END OF MODIFICATION]: InsumoCard.jsx v5 — 276 → ~130 líneas.
   ImagenInsumoCard.jsx, AccionesInsumoCard.jsx y
   calcularCostoUnitarioInsumo (testeado) extraídos. Mismo contrato de
   props hacia GridInsumos.jsx, mismo comportamiento de hover/badges/
   modal de confirmación. CIERRE de la 2ª ronda de modularización. */ 