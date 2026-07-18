/* [FILE]: src/features/almacen/utils/costoUnitarioInsumo.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — decimotercer test del proyecto, sin red, sin mocks
*/
import { describe, it, expect } from 'vitest';
import { calcularCostoUnitarioInsumo } from './costoUnitarioInsumo';

describe('calcularCostoUnitarioInsumo', () => {
  it('calcula costo_total / cantidad_comprada correctamente', () => {
    expect(calcularCostoUnitarioInsumo({ cantidad_comprada: 1000, costo_total: 15000 })).toBe(15);
  });

  it('retorna 0 si cantidad_comprada es 0 (insumo agotado) — evita división por cero', () => {
    expect(calcularCostoUnitarioInsumo({ cantidad_comprada: 0, costo_total: 15000 })).toBe(0);
  });

  it('retorna 0 si cantidad_comprada es negativa (dato inconsistente, defensivo)', () => {
    expect(calcularCostoUnitarioInsumo({ cantidad_comprada: -5, costo_total: 15000 })).toBe(0);
  });

  it('con costo_total en 0, retorna 0 aunque haya cantidad', () => {
    expect(calcularCostoUnitarioInsumo({ cantidad_comprada: 500, costo_total: 0 })).toBe(0);
  });

  it('maneja decimales correctamente', () => {
    expect(calcularCostoUnitarioInsumo({ cantidad_comprada: 3, costo_total: 10 })).toBeCloseTo(3.333, 3);
  });
});
/* [END OF MODIFICATION]: decimotercer test del proyecto — 5 casos
   cubriendo calcularCostoUnitarioInsumo, incluyendo el caso crítico de
   insumo agotado (cantidad_comprada = 0). */