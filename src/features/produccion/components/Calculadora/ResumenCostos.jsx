/* [FILE]: src/features/produccion/components/Calculadora/ResumenCostos.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — conecta el botón "Imprimir ficha" a pdfService (antes sin handler)
*/
import { Printer } from 'lucide-react';
import { generarFichaPDF, descargarPDF, sanitizarNombreArchivo } from '../../services/pdfService';

export default function ResumenCostos({
  receta, costoInfo = [], precioUnitario, unidades, margen,
  stockAlcanza, cargando, onSimular, onRegistrar, onImprimir,
}) {
  const costoTotal    = costoInfo[0]?.costo_total_produccion ?? 0;
  const costoUnit     = costoInfo[0]?.costo_por_unidad ?? 0;
  const factor        = receta?.cantidad_base > 0 ? Math.round(unidades / receta.cantidad_base) : 1;
  const gananciaUnit  = precioUnitario - costoUnit;
  const gananciaTotal = gananciaUnit * unidades;
  const sinDatos       = costoInfo.length === 0 && !cargando;
  const colorGanancia  = gananciaUnit >= 0 ? 'var(--morae-success-text)' : 'var(--morae-error-text)';
  const fmt = (n) => `$${Number(n).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;

  // ── PDF: normaliza costoInfo (forma de simulación) a FichaPDFInput ──
  // costoInfo trae nombre_insumo/cantidad_requerida/unidad_medida/costo_parcial
  // — distinto de ingredientes_lote (lote ya registrado, usado en
  // ModalDetallesLote.jsx). El servicio no conoce ninguna de las dos
  // formas originales, solo la normalizada.
  const handleImprimir = async () => {
    const datosNormalizados = {
      titulo: receta?.nombre ?? 'Receta sin nombre',
      codigoLote: null, // simulación — aún no es un lote registrado
      unidades,
      ingredientes: costoInfo.map(ing => ({
        nombre: ing.nombre_insumo,
        cantidad: ing.cantidad_requerida,
        unidadMedida: ing.unidad_medida,
        costoParcial: ing.costo_parcial,
      })),
      costoTotal,
      costoPorUnidad: costoUnit,
      precioUnitario,
      gananciaPorUnidad: gananciaUnit,
      gananciaTotal,
    };
    const bytes = await generarFichaPDF(datosNormalizados);
    descargarPDF(bytes, `${sanitizarNombreArchivo(receta?.nombre)} - ${unidades} unidades`);
    onImprimir?.(); // mantiene el callback original por si el padre necesita reaccionar
  };


  return (
    <div className="card-morae overflow-hidden">
      <div style={{ height: 4, background: 'linear-gradient(90deg, var(--morae-terracota), var(--morae-vino))' }} />

      <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--morae-border-soft)' }}>
        <p className="eyebrow-morae mb-1">Resumen de costos</p>
        <h2 className="font-serif text-xl" style={{ color: 'var(--morae-espresso)' }}>
          {receta?.nombre ?? 'Sin receta seleccionada'}
        </h2>
        {receta && (
          <div className="flex items-center gap-2 mt-1.5">
            <span className="badge-morae">{receta.categoria}</span>
            <span className="data-label-morae">{receta.tipo_presentacion ?? ''}</span>
          </div>
        )}
      </div>

      <div className="px-5 py-2">
        {sinDatos && (
          <p className="text-center py-8 text-sm" style={{ color: 'var(--morae-text-muted)' }}>
            Selecciona una receta para ver los costos
          </p>
        )}

        {cargando && (
          <div className="space-y-3 py-2 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="h-3.5 rounded w-28" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
                <div className="h-3.5 rounded w-16" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
              </div>
            ))}
          </div>
        )}

        {!cargando && costoTotal > 0 && (
          <>
            <div className="flex justify-between items-center py-2.5">
              <span className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>Costo por unidad</span>
              <span className="text-sm font-semibold" style={{ color: 'var(--morae-espresso)' }}>{fmt(costoUnit)}</span>
            </div>
            <div className="flex justify-between items-center py-2.5">
              <span className="text-sm" style={{ color: 'var(--morae-text-muted)' }}>Costo base (×{factor})</span>
              <span className="text-sm font-semibold" style={{ color: 'var(--morae-espresso)' }}>{fmt(costoTotal)}</span>
            </div>

            <div style={{ borderTop: '1px solid var(--morae-border)', margin: '8px 0' }} />

            <div className="flex justify-between items-center py-3">
              <div>
                <p className="font-semibold text-sm" style={{ color: 'var(--morae-terracota)' }}>Costo total del lote</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--morae-text-muted)' }}>{unidades} unidades</p>
              </div>
              <p className="font-playfair text-2xl" style={{ color: 'var(--morae-espresso)' }}>{fmt(costoTotal)}</p>
            </div>

            {/* Bloque destacado: precio configurado + ganancia */}
            <div
              className="rounded-md p-4 mt-2"
              style={{ backgroundColor: 'rgba(193,112,96,0.08)', border: '1px solid var(--morae-border-soft)' }}
            >
              <p className="data-label-morae mb-1">Precio de venta · margen {margen}%</p>
              <div className="flex justify-between items-baseline">
                <span className="font-playfair text-2xl" style={{ color: 'var(--morae-espresso)' }}>{fmt(precioUnitario)}</span>
                <span className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>por unidad</span>
              </div>
              <div className="flex justify-between items-center mt-2 pt-2" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
                <span className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>Ganancia total estimada</span>
                <span className="text-sm font-semibold" style={{ color: colorGanancia }}>
                  {gananciaTotal >= 0 ? '+' : ''}{fmt(gananciaTotal)}
                </span>
              </div>
            </div>
          </>
        )}

        {!stockAlcanza && costoTotal > 0 && (
          <div className="mt-4 p-3 rounded-md text-xs" style={{ backgroundColor: 'var(--morae-error-bg)', color: 'var(--morae-error-text)' }}>
            Stock insuficiente — revisa los ingredientes marcados en rojo
          </div>
        )}

        <div className="flex flex-col gap-2 mt-5 pb-5">
          <div className="flex gap-2">
            <button
              type="button" onClick={onSimular} disabled={costoTotal === 0 || cargando}
              className="btn-morae-ghost flex-1 justify-center" style={{ border: '1px solid var(--morae-border)' }}
            >
              Ver simulación
            </button>
            <button
              type="button" onClick={handleImprimir} disabled={costoTotal === 0 || cargando}
              className="flex items-center justify-center rounded transition-colors"
              style={{ border: '1px solid var(--morae-border)', width: 44, color: 'var(--morae-terracota)' }}
              title="Descargar ficha en PDF"
            >
              <Printer size={15} strokeWidth={1.8} />
            </button>
          </div>
          <button
            type="button" onClick={onRegistrar} disabled={!stockAlcanza || costoTotal === 0 || cargando}
            className="btn-morae w-full justify-center"
            style={{ backgroundColor: stockAlcanza && costoTotal > 0 ? 'var(--morae-terracota)' : 'var(--morae-text-muted)' }}
          >
            {stockAlcanza ? 'Registrar lote →' : 'Stock insuficiente'}
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ResumenCostos v5 — botón "Imprimir ficha" ahora
   genera y descarga un PDF real vía pdfService (antes: handler vacío,
   DT-IMPRIMIR-FICHA). Normaliza costoInfo a FichaPDFInput dentro del
   propio componente, sin tocar TabCalculadora.jsx. */