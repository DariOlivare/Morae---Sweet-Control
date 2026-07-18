/* [FILE]: src/features/produccion/components/Calculadora/ModalSimulacion.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño editorial Morae v3
*/
import { X } from 'lucide-react';
import { MODO_PRECIO } from '../../constants';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

export default function ModalSimulacion({
  isOpen, onClose,
  costoInfo = [],
  unidades, precioUnitario,
  margen, modo, receta,
  onGuardarSimulacion,
}) {
  const { containerRef, titleId } = useModalAccesible(isOpen && !!receta, onClose);
  if (!isOpen || !receta) return null;

  const costoTotal    = costoInfo[0]?.costo_total_produccion ?? 0;
  const costoUnit     = costoInfo[0]?.costo_por_unidad ?? 0;
  const gananciaUnit  = precioUnitario - costoUnit;
  const gananciaTotal = gananciaUnit * unidades;
  const ingresoTotal  = precioUnitario * unidades;
  const colorGanancia = gananciaUnit >= 0 ? 'var(--morae-success-text)' : 'var(--morae-error-text)';
  const fmt = (n) => `$${Number(n).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.30)' }}
      onClick={onClose}
    >
      <div className="card-morae w-full max-w-lg morae-scale-up" ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-5"
          style={{ borderBottom: '1px solid var(--morae-border-soft)' }}
        >
          <div>
            <p className="eyebrow-morae mb-1">Simulación detallada</p>
            <h2 id={titleId} className="font-serif text-xl leading-tight" style={{ color: 'var(--morae-espresso)' }}>
              {receta.icono} {receta.nombre}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--morae-text-muted)' }}>
              {unidades} unidades
            </p>
          </div>
          <button type="button" onClick={onClose} style={{ color: 'var(--morae-text-muted)' }} aria-label="Cerrar">
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        <div className="px-6 py-5 max-h-[65vh] overflow-y-auto no-scrollbar">

          {/* Tabla de ingredientes escalados */}
          <p className="eyebrow-morae mb-3">Ingredientes para {unidades} unidades</p>
          <div
            className="rounded-md overflow-hidden mb-6"
            style={{ border: '1px solid var(--morae-border-soft)' }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: 'var(--morae-ivory)' }}>
                  <th className="text-left px-3 py-2.5 data-label-morae">Ingrediente</th>
                  <th className="text-right px-3 py-2.5 data-label-morae">Cantidad</th>
                  <th className="text-right px-3 py-2.5 data-label-morae">Costo</th>
                </tr>
              </thead>
              <tbody>
                {costoInfo.map((ing, i) => (
                  <tr
                    key={ing.insumo_id}
                    style={{ backgroundColor: i % 2 === 0 ? 'transparent' : 'var(--morae-ivory)' }}
                  >
                    <td className="px-3 py-2.5" style={{ color: 'var(--morae-espresso)' }}>{ing.nombre_insumo}</td>
                    <td className="px-3 py-2.5 text-right" style={{ color: 'var(--morae-text-muted)' }}>
                      {Number(ing.cantidad_requerida).toFixed(2)} {ing.unidad_medida}
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium" style={{ color: 'var(--morae-espresso)' }}>
                      {fmt(ing.costo_parcial)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Resumen financiero — mismo orden que ResumenCostos para consistencia */}
          <p className="eyebrow-morae mb-3">Resumen financiero</p>
          <div className="rounded-md overflow-hidden" style={{ border: '1px solid var(--morae-border-soft)' }}>
            {[
              { label: 'Costo por unidad', valor: fmt(costoUnit) },
              { label: 'Costo total ingredientes', valor: fmt(costoTotal) },
              { label: `Precio de venta (${modo === MODO_PRECIO.PORCENTAJE ? `${margen}% margen` : 'precio exacto'})`, valor: fmt(precioUnitario) },
              { label: 'Ganancia por unidad', valor: `${gananciaUnit >= 0 ? '+' : ''}${fmt(gananciaUnit)}`, color: colorGanancia },
              { label: 'Ingreso total esperado', valor: fmt(ingresoTotal) },
              { label: `Ganancia total (${unidades} und)`, valor: `${gananciaTotal >= 0 ? '+' : ''}${fmt(gananciaTotal)}`, color: colorGanancia, destacado: true },
            ].map((fila, i) => (
              <div
                key={fila.label}
                className="flex justify-between items-center px-4 py-3"
                style={{
                  backgroundColor: i % 2 === 0 ? 'transparent' : 'var(--morae-ivory)',
                  borderTop: i > 0 ? '1px solid var(--morae-border-soft)' : 'none',
                }}
              >
                <span className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>{fila.label}</span>
                <span
                  className={fila.destacado ? 'font-playfair text-lg' : 'text-sm font-semibold'}
                  style={{ color: fila.color ?? 'var(--morae-espresso)' }}
                >
                  {fila.valor}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
          <button
            type="button"
            onClick={() => { onGuardarSimulacion(); onClose(); }}
            className="btn-morae-ghost flex-1 justify-center"
            style={{ border: '1px solid var(--morae-border)' }}
          >
            Guardar simulación
          </button>
          <button type="button" onClick={onClose} className="btn-morae flex-1 justify-center">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalSimulacion v3 — editorial, mismo orden de 6 ítems que ResumenCostos */