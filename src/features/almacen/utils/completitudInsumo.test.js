/* [FILE]: src/features/almacen/utils/completitudInsumo.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — décimo test del proyecto, sin red, sin mocks
*/
import { describe, it, expect } from 'vitest';
import { calcularCompletitudInsumo } from './completitudInsumo';

const FORM_VACIO = { nombre: '', cantidad_comprada: '', costo_total: '' };

describe('calcularCompletitudInsumo', () => {
  it('retorna 0% con el formulario completamente vacío', () => {
    expect(calcularCompletitudInsumo(FORM_VACIO)).toBe(0);
  });

  it('retorna 100% con los 3 campos válidos', () => {
    expect(calcularCompletitudInsumo({ nombre: 'Leche Condensada', cantidad_comprada: '1000', costo_total: '15000' })).toBe(100);
  });

  it('retorna 33% con solo el nombre válido', () => {
    expect(calcularCompletitudInsumo({ ...FORM_VACIO, nombre: 'Leche' })).toBe(33);
  });

  it('retorna 67% con nombre y cantidad válidos, costo vacío', () => {
    expect(calcularCompletitudInsumo({ nombre: 'Leche', cantidad_comprada: '500', costo_total: '' })).toBe(67);
  });

  it('nombre de menos de 3 caracteres NO cuenta como completo', () => {
    expect(calcularCompletitudInsumo({ ...FORM_VACIO, nombre: 'Ab' })).toBe(0);
  });

  it('cantidad_comprada en "0" NO cuenta como completa (parseFloat > 0 requerido)', () => {
    expect(calcularCompletitudInsumo({ nombre: 'Leche', cantidad_comprada: '0', costo_total: '' })).toBe(33);
  });

  it('costo_total negativo NO cuenta como completo', () => {
    expect(calcularCompletitudInsumo({ nombre: 'Leche', cantidad_comprada: '', costo_total: '-100' })).toBe(33);
  });
});
/* [END OF MODIFICATION]: décimo test del proyecto — 7 casos cubriendo
   calcularCompletitudInsumo, incluyendo los límites de validación
   heredados (>=3 caracteres, > 0 numérico). */