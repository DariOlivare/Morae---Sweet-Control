/* [FILE]: src/features/produccion/services/pdfService.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: UI-UX-PRO-MAX — Rediseño Premium Layout & Naming
*/
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

// ── Paleta Morae Minimalista (rgb 0-1) ──────────────────────────
const COLOR_VINO       = rgb(0.290, 0.082, 0.129); // #4A1521
const COLOR_TERRACOTA  = rgb(0.757, 0.510, 0.463); // #C18276
const COLOR_MUTED      = rgb(0.549, 0.482, 0.455); // #8C7B74
const COLOR_BORDE_SOFT = rgb(0.920, 0.900, 0.880); 
const COLOR_IVORY      = rgb(0.976, 0.965, 0.957);
const COLOR_SUCCESS    = rgb(0.086, 0.396, 0.204);
const COLOR_ERROR      = rgb(0.624, 0.071, 0.224);
const COLOR_BLANCO     = rgb(1, 1, 1);

const ANCHO_PAGINA = 595; // A4
const ALTO_PAGINA  = 842;

// 🛡️ Filtro y seguridad
const safeText = (txt) => {
  if (txt === null || txt === undefined) return '';
  return String(txt).normalize('NFC').replace(/—/g, '-').replace(/[\u2000-\u206F\u00A0]/g, ' ').replace(/[^\x00-\xFF]/g, '');
};

const drawTextSafe = (pageObj, textData, options) => {
  let finalString = safeText(textData);
  if (!finalString) finalString = ' ';
  pageObj.drawText(finalString, options);
};

// 💵 Formateador financiero
const fmt = (n) => {
  const num = Number(n ?? 0);
  if (isNaN(num)) return '$0';
  const limpio = String(num.toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 })).replace(/[\u2000-\u206F\u00A0]/g, '.');
  return safeText(`$${limpio}`);
};

// 📐 Helper: Calcula X para alinear texto a la derecha
const getAlignRightX = (text, font, size, rightMarginX) => {
  const textWidth = font.widthOfTextAtSize(safeText(text), size);
  return rightMarginX - textWidth;
};

export async function generarFichaPDF(datos) {
  const pdfDoc = await PDFDocument.create();
  const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBld = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const page = pdfDoc.addPage([ANCHO_PAGINA, ALTO_PAGINA]);
  
  // Línea de acento superior
  page.drawRectangle({ x: 0, y: ALTO_PAGINA - 6, width: ANCHO_PAGINA, height: 6, color: COLOR_VINO });

  // ── Header Minimalista ────────────────────────────────────
  drawTextSafe(page, 'MORAE | SWEET CONTROL', { x: 50, y: 790, size: 8, font: fontBld, color: COLOR_MUTED });
  
  const fechaTexto = `Generado el ${new Date().toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  drawTextSafe(page, fechaTexto, { x: getAlignRightX(fechaTexto, fontReg, 8, 545), y: 790, size: 8, font: fontReg, color: COLOR_MUTED });

  drawTextSafe(page, datos.titulo || 'Receta sin nombre', { x: 50, y: 755, size: 24, font: fontBld, color: COLOR_VINO });

  const subtituloLote = datos.codigoLote ? `Lote de producción: ${datos.codigoLote}` : 'Simulación de costos — No registrado';
  drawTextSafe(page, subtituloLote, { x: 50, y: 735, size: 10, font: fontReg, color: COLOR_MUTED });

  const unidadesBadge = `${datos.unidades || 0} unidades`;
  drawTextSafe(page, unidadesBadge, { x: getAlignRightX(unidadesBadge, fontBld, 14, 545), y: 755, size: 14, font: fontBld, color: COLOR_TERRACOTA });

  page.drawLine({ start: { x: 50, y: 710 }, end: { x: 545, y: 710 }, thickness: 1, color: COLOR_BORDE_SOFT });

  // ── Tabla de ingredientes ───────────────────────────────────
  let y = 670;
  drawTextSafe(page, 'DESGLOSE DE INGREDIENTES', { x: 50, y, size: 9, font: fontBld, color: COLOR_VINO });
  y -= 20;

  // Fondo cabecera tabla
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
        page.drawRectangle({ x: 50, y: y - 6, width: 495, height: 18, color: rgb(0.99, 0.985, 0.98) });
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
  
  // Notas legales (Izquierda)
  drawTextSafe(page, 'Notas internas:', { x: 50, y: y - 10, size: 9, font: fontBld, color: COLOR_MUTED });
  drawTextSafe(page, 'Documento de control interno operativo.', { x: 50, y: y - 24, size: 8, font: fontReg, color: COLOR_MUTED });
  drawTextSafe(page, 'Costos basados en historial o proyecciones de', { x: 50, y: y - 36, size: 8, font: fontReg, color: COLOR_MUTED });
  drawTextSafe(page, 'insumos al momento de la generación.', { x: 50, y: y - 48, size: 8, font: fontReg, color: COLOR_MUTED });

  // Caja Financiera (Derecha)
  const boxX = 295, boxW = 250, boxH = 130;
  page.drawRectangle({ x: boxX, y: y - boxH + 15, width: boxW, height: boxH, color: COLOR_BLANCO, borderColor: COLOR_BORDE_SOFT, borderWidth: 1 });
  page.drawRectangle({ x: boxX, y: y - boxH + 15, width: boxW, height: 35, color: COLOR_IVORY }); // Fondo inferior del total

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

  // Total Final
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

// 📌 MODIFICADO: Permite espacios para un formato más legible
export function sanitizarNombreArchivo(texto) {
  const stringSeguro = texto ? String(texto) : 'Ficha';
  return stringSeguro
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_\s]/g, '') // Ahora preserva los espacios
    .trim()
    .replace(/\s+/g, ' '); // Evita dobles espacios
}