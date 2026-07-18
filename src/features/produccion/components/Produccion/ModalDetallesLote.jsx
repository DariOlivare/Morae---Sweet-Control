/* [FILE]: src/features/produccion/components/Produccion/ModalDetallesLote.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — agrega descarga de ficha PDF para lotes ya registrados
*/
import { Download } from 'lucide-react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';
import { generarFichaPDF, descargarPDF, sanitizarNombreArchivo } from '../../services/pdfService';

export default function ModalDetallesLote({ isOpen, onClose, lote, ingredientes, cargando }) {
  const { containerRef, titleId } = useModalAccesible(isOpen && !!lote, onClose);
  if (!isOpen || !lote) return null;

  const fmt = (n) => `$${Number(n ?? 0).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;
  const ganancia = (lote.unidades_vendidas * lote.precio_unitario) - ((lote.unidades_vendidas / lote.unidades_producidas) * lote.costo_total);

  // ── PDF: normaliza ingredientes_lote (snapshot histórico real) a
  // FichaPDFInput. Distinto de costoInfo (simulación, usado en
  // ResumenCostos.jsx) — el servicio no conoce ninguna de las dos formas
  // originales, solo la normalizada. Ganancia aquí es la del LOTE
  // COMPLETO proyectada (costo_total vs precio_unitario × unidades
  // producidas), no la parcial de "ganancia" arriba (que es solo lo
  // efectivamente vendido) — son métricas distintas con propósitos
  // distintos, no se reemplaza una por otra.
  const costoPorUnidadLote   = lote.unidades_producidas > 0 ? lote.costo_total / lote.unidades_producidas : 0;
  const gananciaPorUnidadLote = lote.precio_unitario - costoPorUnidadLote;
  const gananciaTotalLote     = gananciaPorUnidadLote * lote.unidades_producidas;

  const handleDescargarPDF = async () => {
    const datosNormalizados = {
      titulo: lote.recetas?.nombre ?? 'Receta sin nombre',
      codigoLote: lote.codigo_lote,
      unidades: lote.unidades_producidas,
      ingredientes: ingredientes.map(ing => ({
        nombre: ing.nombre_insumo_snapshot,
        cantidad: ing.cantidad_usada,
        unidadMedida: ing.unidad_medida_snapshot,
        costoParcial: ing.costo_parcial,
      })),
      costoTotal: lote.costo_total,
      costoPorUnidad: costoPorUnidadLote,
      precioUnitario: lote.precio_unitario,
      gananciaPorUnidad: gananciaPorUnidadLote,
      gananciaTotal: gananciaTotalLote,
    };
    const bytes = await generarFichaPDF(datosNormalizados);
    descargarPDF(bytes, `${sanitizarNombreArchivo(lote.recetas?.nombre)} - ${lote.unidades_producidas} unidades - ${lote.codigo_lote}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm" style={{ backgroundColor: 'rgba(42,27,20,0.30)' }} onClick={onClose}>
      <div className="card-morae w-full max-w-lg morae-scale-up" ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={e => e.stopPropagation()}>
        <div className="p-5 flex justify-between items-start" style={{ borderBottom: '1px solid var(--morae-border-soft)' }}>
          <div className="flex items-center gap-3 min-w-0">
            {lote.recetas?.imagen_url ? (
              <img
                src={lote.recetas.imagen_url}
                alt={lote.recetas.nombre}
                className="rounded-md object-cover shrink-0"
                style={{ width: 48, height: 48 }}
              />
            ) : (
              <span className="text-3xl shrink-0">{lote.recetas?.icono ?? '🍰'}</span>
            )}
            <div className="min-w-0">
              <h2 id={titleId} className="font-serif text-lg" style={{ color: 'var(--morae-espresso)' }}>Detalles del lote</h2>
              <p className="data-label-morae mt-1">{lote.codigo_lote} · {lote.recetas?.nombre}</p>
            </div>
          </div>
          <button onClick={onClose} style={{ color: 'var(--morae-text-muted)' }}>✕</button>
        </div>

        <div className="p-5 max-h-[60vh] overflow-y-auto no-scrollbar">
          <p className="eyebrow-morae mb-3">Ingredientes utilizados (costos históricos)</p>
          {cargando ? (
            <div className="space-y-2 mb-5 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-8 rounded" style={{ backgroundColor: 'var(--morae-border-soft)' }} />)}</div>
          ) : (
            <div className="rounded-md overflow-hidden mb-5" style={{ border: '1px solid var(--morae-border-soft)' }}>
              <table className="w-full text-xs">
                <thead><tr style={{ backgroundColor: 'var(--morae-ivory)' }}>
                  {['Ingrediente', 'Cantidad', 'Costo unit.', 'Subtotal'].map(h => <th key={h} className="text-left px-3 py-2 font-medium" style={{ color: 'var(--morae-espresso)' }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {ingredientes.map((ing, i) => (
                    <tr key={ing.id} style={{ backgroundColor: i % 2 === 0 ? 'transparent' : 'var(--morae-ivory)' }}>
                      <td className="px-3 py-2" style={{ color: 'var(--morae-espresso)' }}>{ing.nombre_insumo_snapshot}</td>
                      <td className="px-3 py-2" style={{ color: 'var(--morae-text-muted)' }}>{Number(ing.cantidad_usada).toFixed(2)} {ing.unidad_medida_snapshot}</td>
                      <td className="px-3 py-2" style={{ color: 'var(--morae-text-muted)' }}>{fmt(ing.costo_unitario_snapshot)}</td>
                      <td className="px-3 py-2 font-medium" style={{ color: 'var(--morae-espresso)' }}>{fmt(ing.costo_parcial)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="eyebrow-morae mb-3">Resumen del lote</p>
          <div className="rounded-md overflow-hidden" style={{ border: '1px solid var(--morae-border-soft)' }}>
            {[
              { label: 'Costo total producción', valor: fmt(lote.costo_total) },
              { label: 'Precio por unidad', valor: fmt(lote.precio_unitario) },
              { label: 'Vendidas / Producidas', valor: `${lote.unidades_vendidas} / ${lote.unidades_producidas}` },
              { label: 'Ingreso generado', valor: fmt(lote.unidades_vendidas * lote.precio_unitario), color: 'var(--morae-success-text)' },
              { label: 'Ganancia parcial', valor: fmt(ganancia), color: ganancia >= 0 ? 'var(--morae-success-text)' : 'var(--morae-error-text)' },
            ].map((f, i) => (
              <div key={f.label} className="flex justify-between px-4 py-2.5 text-sm" style={{ backgroundColor: i % 2 === 0 ? 'transparent' : 'var(--morae-ivory)', borderTop: i > 0 ? '1px solid var(--morae-border-soft)' : 'none' }}>
                <span style={{ color: 'var(--morae-text-muted)' }}>{f.label}</span>
                <span className="font-semibold" style={{ color: f.color ?? 'var(--morae-espresso)' }}>{f.valor}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 flex gap-3" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
          <button
            onClick={handleDescargarPDF}
            disabled={cargando}
            className="btn-morae-ghost flex-1 justify-center flex items-center gap-2"
            style={{ border: '1px solid var(--morae-border)' }}
          >
            <Download size={14} strokeWidth={1.8} />
            Descargar ficha PDF
          </button>
          <button onClick={onClose} className="btn-morae flex-1 justify-center">Cerrar</button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalDetallesLote v4 — agrega botón "Descargar
   ficha PDF" vía pdfService, normalizando el snapshot histórico real de
   ingredientes_lote (distinto de costoInfo usado en ResumenCostos.jsx).
   Ganancia del lote completo calculada aparte de la "ganancia parcial"
   ya existente — son métricas distintas, ninguna reemplaza a la otra. */