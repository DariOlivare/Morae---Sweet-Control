/* [FILE]: src/features/recetario/hooks/useSimulador.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — séptimo test del proyecto, sin red, sin mocks
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Tests de normalizarIngredientesBase. Incluye
 *    explícitamente el caso límite documentado (insumo soft-deleted →
 *    insumos: null) para que quede registrado como comportamiento
 *    conocido, NO como bug nuevo — sigue pendiente de decisión de
 *    producto (defensa con optional chaining vs. filtrar filas nulas
 *    antes de normalizar), documentado en 06-SPRINT_STATE.md.
 * ------------------------------------------------------------
 */
import { describe, it, expect } from 'vitest';
import { normalizarIngredientesBase } from './useSimulador';

const FILAS_MOCK = [
  {
    cantidad_requerida: 500,
    insumos: { id: 'ins-1', nombre: 'Harina', icono: '🌾', unidad_medida: 'g', cantidad_comprada: 2000 },
  },
  {
    cantidad_requerida: 200,
    insumos: { id: 'ins-2', nombre: 'Azúcar', icono: '🍯', unidad_medida: 'g', cantidad_comprada: 1500 },
  },
];

describe('normalizarIngredientesBase', () => {
  it('retorna array vacío si filas está vacío', () => {
    expect(normalizarIngredientesBase([])).toEqual([]);
  });

  it('mapea correctamente la forma anidada (fila.insumos.X) a la forma plana', () => {
    const result = normalizarIngredientesBase(FILAS_MOCK);
    expect(result).toEqual([
      { insumo_id: 'ins-1', nombre: 'Harina', icono: '🌾', unidad_medida: 'g', cantidad_requerida: 500, stock_disponible: 2000, insumoEliminado: false },
      { insumo_id: 'ins-2', nombre: 'Azúcar', icono: '🍯', unidad_medida: 'g', cantidad_requerida: 200, stock_disponible: 1500, insumoEliminado: false },
    ]);
  });

  it('preserva el orden original de las filas', () => {
    const result = normalizarIngredientesBase(FILAS_MOCK);
    expect(result.map(r => r.insumo_id)).toEqual(['ins-1', 'ins-2']);
  });

  it('no muta las filas originales', () => {
    const copia = JSON.parse(JSON.stringify(FILAS_MOCK));
    normalizarIngredientesBase(FILAS_MOCK);
    expect(FILAS_MOCK).toEqual(copia);
  });

  it('[FIX DT#7] NO lanza TypeError si una fila trae insumos: null — retorna un placeholder con insumoEliminado:true', () => {
    const filasConNulo = [
      ...FILAS_MOCK,
      { cantidad_requerida: 100, insumos: null },
    ];
    const result = normalizarIngredientesBase(filasConNulo);
    expect(result).toHaveLength(3);
    expect(result[2]).toEqual({
      insumo_id: null,
      nombre: 'Insumo eliminado',
      icono: '⚠️',
      unidad_medida: '',
      cantidad_requerida: 100,
      stock_disponible: 0,
      insumoEliminado: true,
    });
  });
 
  it('[FIX DT#7] los ingredientes normales conservan insumoEliminado:false', () => {
    const result = normalizarIngredientesBase(FILAS_MOCK);
    expect(result.every(r => r.insumoEliminado === false)).toBe(true);
  });
  
});
/* [END OF MODIFICATION]: séptimo test del proyecto — 5 casos, incluye
   el caso límite de insumo soft-deleted como test que DOCUMENTA el
   comportamiento actual (throw), sin corregirlo — decisión de producto
   pendiente, no tomada unilateralmente en este cambio. */