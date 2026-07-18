/* [FILE]: src/features/analisis/utils/analisisCalculos.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — cobertura de la función pura nueva
*/
import { describe, it, expect } from 'vitest';
import { calcularDeltaPorcentual } from './analisisCalculos';

describe('calcularDeltaPorcentual', () => {
  it('calcula un incremento correctamente', () => {
    expect(calcularDeltaPorcentual(1100, 1000)).toBe(10);
  });

  it('calcula una caída correctamente (negativo)', () => {
    expect(calcularDeltaPorcentual(800, 1000)).toBe(-20);
  });

  it('retorna null si previo es 0 (evita división por cero)', () => {
    expect(calcularDeltaPorcentual(500, 0)).toBeNull();
  });

  it('retorna null si previo es null o undefined (sin dato de comparación)', () => {
    expect(calcularDeltaPorcentual(500, null)).toBeNull();
    expect(calcularDeltaPorcentual(500, undefined)).toBeNull();
  });

  it('retorna 0 si actual y previo son iguales', () => {
    expect(calcularDeltaPorcentual(500, 500)).toBe(0);
  });

  it('redondea a 1 decimal', () => {
    expect(calcularDeltaPorcentual(133, 100)).toBe(33);
    expect(calcularDeltaPorcentual(107, 100)).toBe(7);
  });
});
/* [END OF MODIFICATION]: primer test del feature analisis */