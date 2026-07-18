/* [FILE]: src/features/recetario/utils/wizardIngredientes.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — noveno test del proyecto, sin red, sin mocks
*/
import { describe, it, expect } from 'vitest';
import { agregarIngrediente, actualizarCantidadIngrediente, eliminarIngrediente } from './wizardIngredientes';

const INSUMO_HARINA = { id: 'ins-1', nombre: 'Harina', icono: '🌾', unidad_medida: 'g', cantidad_comprada: 2000 };
const INGREDIENTES_MOCK = [
  { insumo_id: 'ins-1', nombre: 'Harina', icono: '🌾', unidad_medida: 'g', cantidad_requerida: '500', stock_disponible: 2000 },
];

describe('agregarIngrediente', () => {
  it('agrega un insumo nuevo con cantidad_requerida vacía por defecto', () => {
    const result = agregarIngrediente([], INSUMO_HARINA);
    expect(result).toEqual([{
      insumo_id: 'ins-1', nombre: 'Harina', icono: '🌾',
      unidad_medida: 'g', cantidad_requerida: '', stock_disponible: 2000,
    }]);
  });

  it('NO duplica si el insumo ya está agregado — retorna el mismo array', () => {
    const result = agregarIngrediente(INGREDIENTES_MOCK, INSUMO_HARINA);
    expect(result).toBe(INGREDIENTES_MOCK); // misma referencia, sin cambios
    expect(result.length).toBe(1);
  });

  it('no muta el array original al agregar', () => {
    const copia = [...INGREDIENTES_MOCK];
    agregarIngrediente(INGREDIENTES_MOCK, { id: 'ins-2', nombre: 'Azúcar', icono: '🍯', unidad_medida: 'g', cantidad_comprada: 500 });
    expect(INGREDIENTES_MOCK).toEqual(copia);
  });
});

describe('actualizarCantidadIngrediente', () => {
  it('actualiza solo la cantidad_requerida del insumo_id correcto', () => {
    const conDos = [
      ...INGREDIENTES_MOCK,
      { insumo_id: 'ins-2', nombre: 'Azúcar', icono: '🍯', unidad_medida: 'g', cantidad_requerida: '200', stock_disponible: 500 },
    ];
    const result = actualizarCantidadIngrediente(conDos, 'ins-2', '350');
    expect(result[0].cantidad_requerida).toBe('500'); // sin cambios
    expect(result[1].cantidad_requerida).toBe('350'); // actualizado
  });

  it('si el insumo_id no existe, retorna el array sin cambios de contenido', () => {
    const result = actualizarCantidadIngrediente(INGREDIENTES_MOCK, 'ins-inexistente', '999');
    expect(result).toEqual(INGREDIENTES_MOCK);
  });

  it('no muta el array original', () => {
    const copia = JSON.parse(JSON.stringify(INGREDIENTES_MOCK));
    actualizarCantidadIngrediente(INGREDIENTES_MOCK, 'ins-1', '999');
    expect(INGREDIENTES_MOCK).toEqual(copia);
  });
});

describe('eliminarIngrediente', () => {
  it('elimina el ingrediente con el insumo_id dado', () => {
    const result = eliminarIngrediente(INGREDIENTES_MOCK, 'ins-1');
    expect(result).toEqual([]);
  });

  it('si el insumo_id no existe, retorna el array intacto (mismo contenido)', () => {
    const result = eliminarIngrediente(INGREDIENTES_MOCK, 'ins-inexistente');
    expect(result).toEqual(INGREDIENTES_MOCK);
  });

  it('no muta el array original', () => {
    const copia = [...INGREDIENTES_MOCK];
    eliminarIngrediente(INGREDIENTES_MOCK, 'ins-1');
    expect(INGREDIENTES_MOCK).toEqual(copia);
  });
});
/* [END OF MODIFICATION]: noveno test del proyecto — 9 casos cubriendo
   las 3 funciones puras extraídas de useRecetaWizard.js. */