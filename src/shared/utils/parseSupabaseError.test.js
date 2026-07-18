/* [FILE]: src/shared/utils/parseSupabaseError.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: BugFix — remueve casos de 'almacen' (dominio eliminado del parser)
*/
import { describe, it, expect } from 'vitest';
import { parseSupabaseError } from './parseSupabaseError';

describe('parseSupabaseError — dominio recetario (confirmado contra pg_get_functiondef)', () => {
  it('traduce VALIDATION_ERROR', () => {
    expect(parseSupabaseError('VALIDATION_ERROR: El nombre de la receta es obligatorio.', 'recetario'))
      .toBe('Revisa los datos de la receta: hay un campo inválido o incompleto.');
  });

  it('traduce REF_ERROR (insumo referenciado inexistente)', () => {
    expect(parseSupabaseError('REF_ERROR: El insumo xxx no existe o fue dado de baja.', 'recetario'))
      .toBe('Uno de los ingredientes seleccionados ya no existe.');
  });

  it('traduce DUPLICATE_ERROR (unique_violation en nombre de receta)', () => {
    expect(parseSupabaseError('DUPLICATE_ERROR: Ya existe una receta activa con el nombre "X".', 'recetario'))
      .toBe('Ya existe una receta activa con ese nombre.');
  });

  it('traduce RECETA_NO_ENCONTRADA (actualizar_metadatos_receta, simular_escala_receta)', () => {
    expect(parseSupabaseError('RECETA_NO_ENCONTRADA: La receta no existe o fue dada de baja.', 'recetario'))
      .toBe('La receta no existe o fue dada de baja.');
  });

  it('traduce CANTIDAD_INVALIDA (simular_escala_receta)', () => {
    expect(parseSupabaseError('CANTIDAD_INVALIDA: La cantidad objetivo debe ser mayor a cero.', 'recetario'))
      .toBe('La cantidad objetivo debe ser mayor a cero.');
  });

  it('sin código conocido cae al genérico del dominio', () => {
    expect(parseSupabaseError('algo inesperado sin prefijo', 'recetario'))
      .toBe('Ocurrió un error al procesar la operación en el recetario.');
  });
});

describe('parseSupabaseError — dominio produccion (fallbackRaw, NO genérico)', () => {
  it('traduce PERMISO_DENEGADO (el único código real en resolver_lote_vencido)', () => {
    expect(parseSupabaseError('PERMISO_DENEGADO: Solo administradores u operadores pueden resolver lotes vencidos.', 'produccion'))
      .toBe('Solo administradores u operadores pueden resolver lotes vencidos.');
  });

  it('sin código conocido, retorna el mensaje CRUDO (no lo oculta) — caso real: cupo de venta', () => {
    const crudo = 'Solo quedan 3 unidades disponibles para vender en este lote.';
    expect(parseSupabaseError(crudo, 'produccion')).toBe(crudo);
  });

  it('sin código conocido, retorna crudo también para "lote ya cerrado"', () => {
    const crudo = 'El lote ya está cerrado con estado "vendido". No se pueden registrar más ventas.';
    expect(parseSupabaseError(crudo, 'produccion')).toBe(crudo);
  });
});

describe('parseSupabaseError — casos límite', () => {
  it('mensaje vacío/null en recetario cae al genérico', () => {
    expect(parseSupabaseError('', 'recetario'))
      .toBe('Ocurrió un error al procesar la operación en el recetario.');
  });

  it('dominio inexistente retorna el mensaje crudo tal cual (fail-safe)', () => {
    expect(parseSupabaseError('algo raro', 'dominio_inventado')).toBe('algo raro');
  });
});
/* [END OF MODIFICATION]: casos de 'almacen' removidos — ese dominio ya
   no existe en el parser. 10 casos cubriendo recetario/producción. */