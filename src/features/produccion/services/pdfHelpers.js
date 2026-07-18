/* [FILE]: src/features/produccion/services/pdfHelpers.js
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de pdfService.js (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Módulo de helpers puros para generación de PDF —
 *    paleta de colores, utilidades de texto/formato seguras, el
 *    isotipo Morae dibujado vectorialmente (drawIsotipoMorae), y el
 *    folio de trazabilidad SHA-256 (generarFolioTrazabilidad). Nada
 *    aquí conoce el layout completo de la ficha — eso vive solo en
 *    pdfService.js (generarFichaPDF), que es quien orquesta el orden
 *    de dibujo. Extraído de pdfService.js (300+ líneas) como parte de
 *    DT-MODULARIZACIÓN.
 * ------------------------------------------------------------
 */
import { rgb } from 'pdf-lib';

// ── Paleta Morae Minimalista (rgb 0-1) ──────────────────────────
export const COLOR_VINO       = rgb(0.290, 0.082, 0.129); // #4A1521
export const COLOR_TERRACOTA  = rgb(0.757, 0.510, 0.463); // #C18276
export const COLOR_MUTED      = rgb(0.549, 0.482, 0.455); // #8C7B74
export const COLOR_BORDE_SOFT = rgb(0.920, 0.900, 0.880);
export const COLOR_IVORY      = rgb(0.976, 0.965, 0.957);
export const COLOR_SUCCESS    = rgb(0.086, 0.396, 0.204);
export const COLOR_ERROR      = rgb(0.624, 0.071, 0.224);
export const COLOR_BLANCO     = rgb(1, 1, 1);
export const COLOR_ZEBRA      = rgb(0.99, 0.985, 0.98);

export const ANCHO_PAGINA = 595; // A4
export const ALTO_PAGINA  = 842;

// 🛡️ Filtro y seguridad
export const safeText = (txt) => {
  if (txt === null || txt === undefined) return '';
  // eslint-disable-next-line no-control-regex -- necesario: WinAnsi de pdf-lib solo soporta Latin-1 (0x00-0xFF); los caracteres de control 0x00-0x1F se conservan a propósito, no se eliminan aquí
   return String(txt).normalize('NFC').replace(/—/g, '-').replace(/[\u2000-\u206F\u00A0]/g, ' ').replace(/[^\x00-\xFF]/g, '');
 };

export const drawTextSafe = (pageObj, textData, options) => {
  let finalString = safeText(textData);
  if (!finalString) finalString = ' ';
  pageObj.drawText(finalString, options);
};

// 💵 Formateador financiero
export const fmt = (n) => {
  const num = Number(n ?? 0);
  if (isNaN(num)) return '$0';
  const limpio = String(num.toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 })).replace(/[\u2000-\u206F\u00A0]/g, '.');
  return safeText(`$${limpio}`);
};

// 📐 Helper: Calcula X para alinear texto a la derecha
export const getAlignRightX = (text, font, size, rightMarginX) => {
  const textWidth = font.widthOfTextAtSize(safeText(text), size);
  return rightMarginX - textWidth;
};

/**
 * Dibuja el isotipo Morae (círculo + "M" estilizada + punto) usando
 * primitivas vectoriales de pdf-lib. Coordenadas pre-transformadas
 * del sistema SVG (viewBox 0 0 200 200, Y hacia abajo) al sistema PDF
 * (Y hacia arriba), ancladas en (x, y) como esquina inferior izquierda
 * del bounding box del ícono.
 */
export const drawIsotipoMorae = (page, { x, y, size, color }) => {
  const scale = size / 200;
  const toPdf = (svgX, svgY) => ({
    x: x + svgX * scale,
    y: y + (200 - svgY) * scale,
  });

  // Círculo exterior
  const centro = toPdf(100, 100);
  page.drawEllipse({
    x: centro.x, y: centro.y,
    xScale: 78 * scale, yScale: 78 * scale,
    borderColor: color, borderWidth: Math.max(0.8, 1.1 * scale),
  });

  // ── "M" estilizada — reconstruida con drawLine en segmentos rectos,
  // aproximando cada curva Q con puntos intermedios (interpolación
  // cuadrática de Bézier calculada manualmente, sin depender del
  // parser SVG de pdf-lib) ──
  const grosorM = Math.max(1.2, 2.4 * scale);

  const puntosBezierCuadratica = (p0, p1, p2, pasos = 8) => {
    const puntos = [];
    for (let i = 0; i <= pasos; i++) {
      const t = i / pasos;
      const mt = 1 - t;
      puntos.push({
        x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
        y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
      });
    }
    return puntos;
  };

  const dibujarPoligonal = (puntosSvg) => {
    const puntosPdf = puntosSvg.map(([sx, sy]) => toPdf(sx, sy));
    for (let i = 0; i < puntosPdf.length - 1; i++) {
      page.drawLine({
        start: puntosPdf[i],
        end:   puntosPdf[i + 1],
        thickness: grosorM,
        color,
      });
    }
  };

  // Tramo 1: línea recta M 62,138 → L 62,88
  dibujarPoligonal([[62, 138], [62, 88]]);

  // Tramo 2: curva Q 62,66 → 82,66
  const curva1 = puntosBezierCuadratica({ x: 62, y: 88 }, { x: 62, y: 66 }, { x: 82, y: 66 })
    .map(pt => [pt.x, pt.y]);
  dibujarPoligonal(curva1);

  // Tramo 3: curva Q 100,66 → 100,102
  const curva2 = puntosBezierCuadratica({ x: 82, y: 66 }, { x: 100, y: 66 }, { x: 100, y: 102 })
    .map(pt => [pt.x, pt.y]);
  dibujarPoligonal(curva2);

  // Tramo 4: curva Q 100,66 → 118,66
  const curva3 = puntosBezierCuadratica({ x: 100, y: 102 }, { x: 100, y: 66 }, { x: 118, y: 66 })
    .map(pt => [pt.x, pt.y]);
  dibujarPoligonal(curva3);

  // Tramo 5: curva Q 138,66 → 138,88
  const curva4 = puntosBezierCuadratica({ x: 118, y: 66 }, { x: 138, y: 66 }, { x: 138, y: 88 })
    .map(pt => [pt.x, pt.y]);
  dibujarPoligonal(curva4);

  // Tramo 6: línea recta 138,88 → 138,138
  dibujarPoligonal([[138, 88], [138, 138]]);

  // Punto floral superior
  const punto = toPdf(100, 56);
  page.drawEllipse({
    x: punto.x, y: punto.y,
    xScale: Math.max(0.8, 1.8 * scale), yScale: Math.max(0.8, 1.8 * scale),
    color,
  });
};

/**
 * Genera un folio corto de verificación (SHA-256 truncado) usando
 * la Web Crypto API nativa del navegador — sin dependencias nuevas.
 * @returns {Promise<string|null>} null si no hay codigoLote (simulación)
 */
export const generarFolioTrazabilidad = async (datos) => {
  if (!datos.codigoLote) return null;
  const base = `${datos.codigoLote}|${safeText(datos.titulo)}|${datos.costoTotal}|${datos.unidades}`;
  const encoder = new TextEncoder();
  const buffer = await crypto.subtle.digest('SHA-256', encoder.encode(base));
  const hex = Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  return hex.slice(0, 12).toUpperCase();
};
/* [END OF MODIFICATION]: pdfHelpers.js — nuevo módulo, extrae paleta,
   utilidades de texto/formato, drawIsotipoMorae y
   generarFolioTrazabilidad desde pdfService.js. Cero cambios de
   comportamiento: mismas coordenadas, mismo hash, misma interpolación
   Bézier (8 pasos por curva). */