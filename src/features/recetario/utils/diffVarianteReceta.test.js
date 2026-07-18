/* [FILE]: src/features/recetario/utils/diffVarianteReceta.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — cobertura de la extracción pura (DT-VARIANTE-RECETA-INCOMPLETA)
*/
import { describe, it, expect } from 'vitest';
import { hayDiferenciaIngredientes } from './diffVarianteReceta';

const BASE = [
  { insumo_id: 'ins-1', cantidad_requerida: '200' },
  { insumo_id: 'ins-2', cantidad_requerida: '50' },
];

describe('hayDiferenciaIngredientes', () => {
  it('retorna false si ambos arrays son idénticos', () => {
    expect(hayDiferenciaIngredientes(BASE, BASE)).toBe(false);
  });

  it('retorna false ante ruido de punto flotante trivial (< epsilon)', () => {
    const actual = [
      { insumo_id: 'ins-1', cantidad_requerida: 200.00001 },
      { insumo_id: 'ins-2', cantidad_requerida: '50' },
    ];
    expect(hayDiferenciaIngredientes(BASE, actual)).toBe(false);
  });

  it('detecta un ingrediente agregado', () => {
    const actual = [...BASE, { insumo_id: 'ins-3', cantidad_requerida: '10' }];
    expect(hayDiferenciaIngredientes(BASE, actual)).toBe(true);
  });

  it('detecta un ingrediente eliminado', () => {
    const actual = [BASE[0]];
    expect(hayDiferenciaIngredientes(BASE, actual)).toBe(true);
  });

  it('detecta una cantidad modificada en un ingrediente existente', () => {
    const actual = [
      { insumo_id: 'ins-1', cantidad_requerida: '999' },
      { insumo_id: 'ins-2', cantidad_requerida: '50' },
    ];
    expect(hayDiferenciaIngredientes(BASE, actual)).toBe(true);
  });

  it('detecta reemplazo total (mismo tamaño, insumo_ids distintos)', () => {
    const actual = [
      { insumo_id: 'ins-9', cantidad_requerida: '200' },
      { insumo_id: 'ins-8', cantidad_requerida: '50' },
    ];
    expect(hayDiferenciaIngredientes(BASE, actual)).toBe(true);
  });

  it('retorna false si ambos arrays están vacíos (receta sin ingredientes, sin cambios)', () => {
    expect(hayDiferenciaIngredientes([], [])).toBe(false);
  });
});
/* [END OF MODIFICATION]: primer test de DT-VARIANTE-RECETA-INCOMPLETA — 7 casos, sin red, sin mocks. */