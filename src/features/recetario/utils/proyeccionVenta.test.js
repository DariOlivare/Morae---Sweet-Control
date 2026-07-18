/* [FILE]: src/features/recetario/utils/proyeccionVenta.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — duodécimo test del proyecto, sin red, sin mocks
*/
import { describe, it, expect } from 'vitest';
import { calcularProyeccionVenta } from './proyeccionVenta';

describe('calcularProyeccionVenta', () => {
  it('con margen 30% sobre precio de venta: precio = costo / (1 - 0.30)', () => {
    const result = calcularProyeccionVenta({ costoUnitarioBase: 700, margenGanancia: 30, cantidadNum: 1 });
    expect(result.precioVentaUnitario).toBeCloseTo(1000, 2); // 700 / 0.7 = 1000
    expect(result.gananciaPorUnidad).toBeCloseTo(300, 2);
  });

  it('con margen 0%: precio de venta unitario = costo unitario, ganancia = 0', () => {
    const result = calcularProyeccionVenta({ costoUnitarioBase: 500, margenGanancia: 0, cantidadNum: 10 });
    expect(result.precioVentaUnitario).toBe(500);
    expect(result.gananciaPorUnidad).toBe(0);
    expect(result.gananciaTotalProyec).toBe(0);
  });

  it('con margenGanancia >= 100: retorna precio 0 (evita división por cero/negativo)', () => {
    const result = calcularProyeccionVenta({ costoUnitarioBase: 500, margenGanancia: 100, cantidadNum: 5 });
    expect(result.precioVentaUnitario).toBe(0);
    expect(result.gananciaPorUnidad).toBe(-500); // 0 - 500
  });

  it('multiplica correctamente por cantidadNum para los totales', () => {
    const result = calcularProyeccionVenta({ costoUnitarioBase: 100, margenGanancia: 50, cantidadNum: 20 });
    // precio unitario = 100 / 0.5 = 200, ganancia unitaria = 100
    expect(result.precioVentaTotal).toBeCloseTo(4000, 2);   // 200 * 20
    expect(result.gananciaTotalProyec).toBeCloseTo(2000, 2); // 100 * 20
  });

  it('con cantidadNum en 0: totales en 0, pero precio/ganancia por unidad siguen calculándose', () => {
    const result = calcularProyeccionVenta({ costoUnitarioBase: 700, margenGanancia: 30, cantidadNum: 0 });
    expect(result.precioVentaTotal).toBe(0);
    expect(result.gananciaTotalProyec).toBe(0);
    expect(result.precioVentaUnitario).toBeCloseTo(1000, 2);
  });

  it('con costoUnitarioBase en 0: todo el resultado queda en 0', () => {
    const result = calcularProyeccionVenta({ costoUnitarioBase: 0, margenGanancia: 30, cantidadNum: 10 });
    expect(result.precioVentaUnitario).toBe(0);
    expect(result.gananciaPorUnidad).toBe(0);
    expect(result.precioVentaTotal).toBe(0);
  });
});
/* [END OF MODIFICATION]: duodécimo test del proyecto — 6 casos
   cubriendo calcularProyeccionVenta, incluyendo el caso límite de
   margen >= 100 (guarda contra división por cero/negativo) y el de
   costo base en 0. */