/* [FILE]: src/features/produccion/services/pdfService.js
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — DT-MODULARIZACIÓN: helpers extraídos a pdfHelpers.js, este archivo queda como orquestador
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Refactor estructural — pdfService.js pasó de 300+
 *    líneas a este orquestador. Paleta de colores, utilidades de
 *    texto/formato, drawIsotipoMorae y generarFolioTrazabilidad viven
 *    ahora en pdfHelpers.js. generarFichaPDF es la ÚNICA función que
 *    conoce el layout completo de la ficha (orden de dibujo: header →
 *    tabla zebra de ingredientes → caja financiera) — por eso se queda
 *    aquí como orquestador, no en helpers. descargarPDF y
 *    sanitizarNombreArchivo se quedan también: son triviales y no
 *    tienen relación con el dibujo del PDF en sí, moverlas sería
 *    fragmentación sin beneficio real.
 *
 *    COMPATIBILIDAD: ResumenCostos.jsx y ModalDetallesLote.jsx importan
 *    { generarFichaPDF, descargarPDF, sanitizarNombreArchivo } desde
 *    esta misma ruta — ningún nombre ni firma cambia, cero ediciones
 *    necesarias en esos consumidores.
 * 🔐 NOTA BACKEND: Folio de trazabilidad vía Web Crypto API nativa
 *    (crypto.subtle.digest, SHA-256) — sin librerías nuevas. Solo se
 *    calcula/imprime si datos.codigoLote existe (lote real, no
 *    simulación). QR escaneable real sigue pausado (requiere
 *    dependencia npm nueva no declarada en package.json).
 * ------------------------------------------------------------
 */
import { PDFDocument, StandardFonts } from 'pdf-lib';
import {
  COLOR_VINO, COLOR_TERRACOTA, COLOR_MUTED, COLOR_BORDE_SOFT,
  COLOR_IVORY, COLOR_SUCCESS, COLOR_ERROR, COLOR_BLANCO, COLOR_ZEBRA,
  ANCHO_PAGINA, ALTO_PAGINA,
  safeText, drawTextSafe, fmt, getAlignRightX,
  drawIsotipoMorae, generarFolioTrazabilidad,
} from './pdfHelpers';

export async function generarFichaPDF(datos) {
  const folioHash = await generarFolioTrazabilidad(datos); // null si es simulación

  const pdfDoc = await PDFDocument.create();
  const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBld = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const page = pdfDoc.addPage([ANCHO_PAGINA, ALTO_PAGINA]);

  // Línea de acento superior
  page.drawRectangle({ x: 0, y: ALTO_PAGINA - 6, width: ANCHO_PAGINA, height: 6, color: COLOR_VINO });

  // ── Header Minimalista ────────────────────────────────────
  drawIsotipoMorae(page, { x: 50, y: 745, size: 34, color: COLOR_VINO });

  drawTextSafe(page, 'MORAE | SWEET CONTROL', { x: 50, y: 790, size: 8, font: fontBld, color: COLOR_MUTED });

  const fechaTexto = `Generado el ${new Date().toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  drawTextSafe(page, fechaTexto, { x: getAlignRightX(fechaTexto, fontReg, 8, 545), y: 790, size: 8, font: fontReg, color: COLOR_MUTED });

  drawTextSafe(page, datos.titulo || 'Receta sin nombre', { x: 94, y: 755, size: 24, font: fontBld, color: COLOR_VINO });

  const subtituloLote = datos.codigoLote ? `Lote de producción: ${datos.codigoLote}` : 'Simulación de costos — No registrado';
  drawTextSafe(page, subtituloLote, { x: 94, y: 735, size: 10, font: fontReg, color: COLOR_MUTED });

  if (folioHash) {
    drawTextSafe(page, `Folio verificable: ${folioHash}`, { x: 94, y: 722, size: 7, font: fontReg, color: COLOR_MUTED });
  }

  const unidadesBadge = `${datos.unidades || 0} unidades`;
  drawTextSafe(page, unidadesBadge, { x: getAlignRightX(unidadesBadge, fontBld, 14, 545), y: 755, size: 14, font: fontBld, color: COLOR_TERRACOTA });

  page.drawLine({ start: { x: 50, y: 710 }, end: { x: 545, y: 710 }, thickness: 1, color: COLOR_BORDE_SOFT });

  // ── Tabla de ingredientes ───────────────────────────────────
  let y = 670;
  drawTextSafe(page, 'DESGLOSE DE INGREDIENTES', { x: 50, y, size: 9, font: fontBld, color: COLOR_VINO });
  y -= 20;

  page.drawRectangle({ x: 50, y: y - 8, width: 495, height: 22, color: COLOR_IVORY });
  drawTextSafe(page, 'Ingrediente', { x: 60, y: y - 2, size: 9, font: fontBld, color: COLOR_VINO });
  drawTextSafe(page, 'Cantidad',    { x: getAlignRightX('Cantidad', fontBld, 9, 410), y: y - 2, size: 9, font: fontBld, color: COLOR_VINO });
  drawTextSafe(page, 'Costo Parcial', { x: getAlignRightX('Costo Parcial', fontBld, 9, 535), y: y - 2, size: 9, font: fontBld, color: COLOR_VINO });

  y -= 24;

  let isZebra = false;
  if (Array.isArray(datos.ingredientes)) {
    for (const ing of datos.ingredientes) {
      if (y < 250) break; // Límite seguro para la caja inferior

      if (isZebra) {
        page.drawRectangle({ x: 50, y: y - 6, width: 495, height: 18, color: COLOR_ZEBRA });
      }

      drawTextSafe(page, safeText(ing.nombre).slice(0, 50), { x: 60, y, size: 9, font: fontReg, color: COLOR_MUTED });

      const cantidadTxt = `${Number(ing.cantidad || 0).toFixed(2)} ${ing.unidadMedida || ''}`;
      drawTextSafe(page, cantidadTxt, { x: getAlignRightX(cantidadTxt, fontReg, 9, 410), y, size: 9, font: fontReg, color: COLOR_MUTED });

      const costoTxt = fmt(ing.costoParcial);
      drawTextSafe(page, costoTxt, { x: getAlignRightX(costoTxt, fontReg, 9, 535), y, size: 9, font: fontReg, color: COLOR_VINO });

      y -= 18;
      isZebra = !isZebra;
    }
  }

  page.drawLine({ start: { x: 50, y: y + 5 }, end: { x: 545, y: y + 5 }, thickness: 1, color: COLOR_BORDE_SOFT });

  // ── Caja Flotante: Resumen Financiero ──────────────────────────
  y -= 40;

  drawTextSafe(page, 'Notas internas:', { x: 50, y: y - 10, size: 9, font: fontBld, color: COLOR_MUTED });
  drawTextSafe(page, 'Documento de control interno operativo.', { x: 50, y: y - 24, size: 8, font: fontReg, color: COLOR_MUTED });
  drawTextSafe(page, 'Costos basados en historial o proyecciones de', { x: 50, y: y - 36, size: 8, font: fontReg, color: COLOR_MUTED });
  drawTextSafe(page, 'insumos al momento de la generación.', { x: 50, y: y - 48, size: 8, font: fontReg, color: COLOR_MUTED });

  const boxX = 295, boxW = 250, boxH = 130;
  page.drawRectangle({ x: boxX, y: y - boxH + 15, width: boxW, height: boxH, color: COLOR_BLANCO, borderColor: COLOR_BORDE_SOFT, borderWidth: 1 });
  page.drawRectangle({ x: boxX, y: y - boxH + 15, width: boxW, height: 35, color: COLOR_IVORY });

  let ry = y;
  drawTextSafe(page, 'RESUMEN FINANCIERO', { x: boxX + 15, y: ry, size: 9, font: fontBld, color: COLOR_VINO });
  ry -= 25;

  const filas = [
    ['Costo por unidad',   fmt(datos.costoPorUnidad)],
    ['Costo base (Total)', fmt(datos.costoTotal)],
    ['Precio sugerido/u.', fmt(datos.precioUnitario)],
    ['Margen por unidad',  `${(datos.gananciaPorUnidad || 0) >= 0 ? '+' : ''}${fmt(datos.gananciaPorUnidad)}`],
  ];

  for (const [label, valor] of filas) {
    drawTextSafe(page, label, { x: boxX + 15, y: ry, size: 9, font: fontReg, color: COLOR_MUTED });
    drawTextSafe(page, valor, { x: getAlignRightX(valor, fontBld, 9, boxX + boxW - 15), y: ry, size: 9, font: fontBld, color: COLOR_VINO });
    ry -= 18;
  }

  ry -= 6;
  drawTextSafe(page, 'Ganancia del Lote', { x: boxX + 15, y: ry, size: 10, font: fontBld, color: COLOR_VINO });

  const gananciaFinal = datos.gananciaTotal || 0;
  const textoGanancia = `${gananciaFinal >= 0 ? '+' : ''}${fmt(gananciaFinal)}`;
  const colorTotal = gananciaFinal >= 0 ? COLOR_SUCCESS : COLOR_ERROR;

  drawTextSafe(page, textoGanancia, {
    x: getAlignRightX(textoGanancia, fontBld, 14, boxX + boxW - 15),
    y: ry - 2, size: 14, font: fontBld, color: colorTotal
  });

  return pdfDoc.save();
}

export function descargarPDF(bytes, nombreArchivo) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `${nombreArchivo}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function sanitizarNombreArchivo(texto) {
  const stringSeguro = texto ? String(texto) : 'Ficha';
  return stringSeguro
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_\s]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
}
/* [END OF MODIFICATION]: pdfService.js — 300+ líneas → orquestador
   (~140 líneas). Paleta, utilidades de texto y helpers de dibujo
   viven en pdfHelpers.js. generarFichaPDF/descargarPDF/
   sanitizarNombreArchivo mantienen exactamente el mismo nombre y firma
   — ResumenCostos.jsx y ModalDetallesLote.jsx no requieren ningún
   cambio. */