/* [FILE]: src/features/analisis/services/analisisPdfService.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — reutiliza pdfHelpers.js/pdfService.js de features/produccion (cross-feature, mismo criterio ya usado en InsumoDrawer.jsx/EtapaInformacion.jsx)
*/
/**
 * ✨ NOTA FRONTEND: paleta, safeText/drawTextSafe/fmt/getAlignRightX y
 * drawIsotipoMorae vienen de features/produccion/services/pdfHelpers.js
 * (ya exportados y testeados con las fichas de lote) — no se
 * reimplementan aquí. descargarPDF/sanitizarNombreArchivo también se
 * reutilizan de pdfService.js, mismo módulo. Cross-feature import
 * deliberado — mismo patrón ya usado en InsumoDrawer.jsx (importa
 * ModalRecortarImagen de recetario) y EtapaInformacion.jsx (importa
 * CintaIconos de almacen).
 */
import { PDFDocument, StandardFonts } from 'pdf-lib';
import {
  COLOR_VINO, COLOR_MUTED, COLOR_BORDE_SOFT,
  COLOR_IVORY, COLOR_ERROR,
  ANCHO_PAGINA, ALTO_PAGINA,
  safeText, drawTextSafe, fmt, getAlignRightX, drawIsotipoMorae,
} from '@/features/produccion/services/pdfHelpers';
export { descargarPDF, sanitizarNombreArchivo } from '@/features/produccion/services/pdfService';

export async function generarPDFAnalisisEjecutivo(datos, rangoTexto) {
  const pdfDoc  = await PDFDocument.create();
  const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBld = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const page    = pdfDoc.addPage([ANCHO_PAGINA, ALTO_PAGINA]);

  page.drawRectangle({ x: 0, y: ALTO_PAGINA - 6, width: ANCHO_PAGINA, height: 6, color: COLOR_VINO });

  drawIsotipoMorae(page, { x: 50, y: 745, size: 34, color: COLOR_VINO });
  drawTextSafe(page, 'MORAE | SWEET CONTROL', { x: 50, y: 790, size: 8, font: fontBld, color: COLOR_MUTED });

  const fechaTexto = `Generado el ${new Date().toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  drawTextSafe(page, fechaTexto, { x: getAlignRightX(fechaTexto, fontReg, 8, 545), y: 790, size: 8, font: fontReg, color: COLOR_MUTED });

  drawTextSafe(page, 'Análisis Ejecutivo', { x: 94, y: 755, size: 22, font: fontBld, color: COLOR_VINO });
  drawTextSafe(page, `Rango: ${rangoTexto}`, { x: 94, y: 735, size: 10, font: fontReg, color: COLOR_MUTED });

  page.drawLine({ start: { x: 50, y: 710 }, end: { x: 545, y: 710 }, thickness: 1, color: COLOR_BORDE_SOFT });

  // ── KPIs financieros ──────────────────────────────────────────
  let y = 675;
  drawTextSafe(page, 'RESUMEN FINANCIERO', { x: 50, y, size: 9, font: fontBld, color: COLOR_VINO });
  y -= 22;

  const f = datos.financiero || {};
  const kpisFila = [
    ['Ingresos',          fmt(f.ingresos_total)],
    ['Ganancia realizada', fmt(f.ganancia_total)],
    ['Margen promedio',   `${f.margen_promedio ?? 0}%`],
    ['Lotes en el rango', String(f.total_lotes ?? 0)],
  ];
  const colWidth = 495 / 4;
  kpisFila.forEach(([label, valor], i) => {
    const x = 50 + i * colWidth;
    drawTextSafe(page, label, { x, y, size: 8, font: fontReg, color: COLOR_MUTED });
    drawTextSafe(page, valor, { x, y: y - 16, size: 13, font: fontBld, color: COLOR_VINO });
  });
  y -= 45;

  page.drawLine({ start: { x: 50, y }, end: { x: 545, y }, thickness: 1, color: COLOR_BORDE_SOFT });
  y -= 24;

  // ── Top recetas rentables ────────────────────────────────────
  drawTextSafe(page, 'TOP RECETAS MÁS RENTABLES', { x: 50, y, size: 9, font: fontBld, color: COLOR_VINO });
  y -= 18;
  for (const item of (datos.top_recetas_rentables || []).slice(0, 5)) {
    if (y < 400) break;
    drawTextSafe(page, safeText(item.nombre).slice(0, 45), { x: 60, y, size: 9, font: fontReg, color: COLOR_MUTED });
    const valor = fmt(item.ganancia_total);
    drawTextSafe(page, valor, { x: getAlignRightX(valor, fontBld, 9, 535), y, size: 9, font: fontBld, color: COLOR_VINO });
    y -= 16;
  }
  y -= 16;

  // ── Top recetas producidas ───────────────────────────────────
  drawTextSafe(page, 'TOP RECETAS MÁS PRODUCIDAS', { x: 50, y, size: 9, font: fontBld, color: COLOR_VINO });
  y -= 18;
  for (const item of (datos.top_recetas_producidas || []).slice(0, 5)) {
    if (y < 240) break;
    drawTextSafe(page, safeText(item.nombre).slice(0, 45), { x: 60, y, size: 9, font: fontReg, color: COLOR_MUTED });
    const valor = `${item.unidades_total} unidades`;
    drawTextSafe(page, valor, { x: getAlignRightX(valor, fontBld, 9, 535), y, size: 9, font: fontBld, color: COLOR_VINO });
    y -= 16;
  }
  y -= 20;

  // ── Mix por categoría ─────────────────────────────────────────
  if (y > 130 && (datos.mix_categoria || []).length > 0) {
    drawTextSafe(page, 'MIX POR CATEGORÍA', { x: 50, y, size: 9, font: fontBld, color: COLOR_VINO });
    y -= 18;
    for (const item of datos.mix_categoria) {
      if (y < 100) break;
      drawTextSafe(page, safeText(item.categoria), { x: 60, y, size: 9, font: fontReg, color: COLOR_MUTED });
      const valor = `${item.porcentaje}%`;
      drawTextSafe(page, valor, { x: getAlignRightX(valor, fontBld, 9, 535), y, size: 9, font: fontBld, color: COLOR_VINO });
      y -= 16;
    }
  }

  // ── Alertas de inventario ─────────────────────────────────────
  const alertas = datos.alertas_inventario || {};
  const boxX = 50, boxW = 495, boxH = 60;
  page.drawRectangle({
    x: boxX, y: 30, width: boxW, height: boxH,
    color: (alertas.total_agotados ?? 0) > 0 ? COLOR_ERROR : COLOR_IVORY,
    opacity: (alertas.total_agotados ?? 0) > 0 ? 0.08 : 1,
  });
  drawTextSafe(page, 'ESTADO ACTUAL DEL ALMACÉN (tiempo real, sin filtro de fecha)', { x: boxX + 12, y: 30 + boxH - 16, size: 8, font: fontBld, color: COLOR_VINO });
  drawTextSafe(page, `Agotados: ${alertas.total_agotados ?? 0}`,   { x: boxX + 12, y: 30 + boxH - 34, size: 10, font: fontReg, color: COLOR_MUTED });
  drawTextSafe(page, `Por revisar: ${alertas.total_alertas ?? 0}`, { x: boxX + 160, y: 30 + boxH - 34, size: 10, font: fontReg, color: COLOR_MUTED });

  return pdfDoc.save();
}
/* [END OF MODIFICATION]: analisisPdfService.js — nuevo servicio, reutiliza pdfHelpers.js/pdfService.js de produccion */