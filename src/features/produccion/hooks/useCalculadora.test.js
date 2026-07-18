/* [FILE]: src/features/produccion/hooks/useCalculadora.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — segundo test del proyecto, sin red, sin mocks
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Tests de calcularPrecioUnitario y calcularStockAlcanza.
 *    M05 (Producción) tuvo el mayor historial de bugs de cálculo de esta
 *    sesión — 5 RPCs con el mismo patrón de error sistemático
 *    (porciones_base/cantidad_disponible/ambigüedad de variables).
 *    Esta lógica del lado del cliente cubre la misma área de riesgo
 *    (cálculo de precio y validación de stock) sin depender de red.
 * ------------------------------------------------------------
 */
import { describe, it, expect } from 'vitest';
import { calcularPrecioUnitario, calcularStockAlcanza } from './useCalculadora';
import { MODO_PRECIO } from '../constants';

describe('calcularPrecioUnitario', () => {
  it('modo porcentaje: calcula precio = costo × (1 + margen/100)', () => {
    const precio = calcularPrecioUnitario({
      costoUnit: 100, modo: MODO_PRECIO.PORCENTAJE, margenPorcentaje: 30, precioExacto: '',
    });
    expect(precio).toBe(130);
  });

  it('modo porcentaje: con margen 0% devuelve exactamente el costo unitario', () => {
    const precio = calcularPrecioUnitario({
      costoUnit: 100, modo: MODO_PRECIO.PORCENTAJE, margenPorcentaje: 0, precioExacto: '',
    });
    expect(precio).toBe(100);
  });

  it('modo porcentaje: con costoUnit en 0 (sin datos aún) devuelve 0, no NaN', () => {
    const precio = calcularPrecioUnitario({
      costoUnit: 0, modo: MODO_PRECIO.PORCENTAJE, margenPorcentaje: 30, precioExacto: '',
    });
    expect(precio).toBe(0);
    expect(precio).not.toBeNaN();
  });

  it('modo porcentaje: redondea a 2 decimales', () => {
    const precio = calcularPrecioUnitario({
      costoUnit: 33.333, modo: MODO_PRECIO.PORCENTAJE, margenPorcentaje: 10, precioExacto: '',
    });
    expect(precio).toBe(36.67);
  });

  it('modo exacto: usa precioExacto directamente, ignora costoUnit/margen', () => {
    const precio = calcularPrecioUnitario({
      costoUnit: 999, modo: MODO_PRECIO.EXACTO, margenPorcentaje: 999, precioExacto: '5000',
    });
    expect(precio).toBe(5000);
  });

  it('modo exacto: con precioExacto vacío devuelve 0, no NaN', () => {
    const precio = calcularPrecioUnitario({
      costoUnit: 100, modo: MODO_PRECIO.EXACTO, margenPorcentaje: 30, precioExacto: '',
    });
    expect(precio).toBe(0);
    expect(precio).not.toBeNaN();
  });
});

describe('calcularStockAlcanza', () => {
  it('retorna false si stockInfo está vacío (aún no hay datos)', () => {
    expect(calcularStockAlcanza([])).toBe(false);
  });

  it('retorna true si todos los ingredientes alcanzan', () => {
    expect(calcularStockAlcanza([{ alcanza: true }, { alcanza: true }])).toBe(true);
  });

  it('retorna false si al menos un ingrediente no alcanza', () => {
    expect(calcularStockAlcanza([{ alcanza: true }, { alcanza: false }])).toBe(false);
  });
});
/* [END OF MODIFICATION]: segundo test del proyecto — cubre la lógica de
   cálculo de precio y validación de stock de M05, el módulo con mayor
   historial de bugs reales esta sesión. 9 casos, todos verificados
   manualmente con Node antes de entregar. */