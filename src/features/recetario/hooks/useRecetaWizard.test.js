/* [FILE]: src/features/recetario/hooks/useRecetaWizard.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — primer test de Recetario (M04), sin red, sin mocks
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Primer test del módulo Recetario. Cubre
 *    validarRequisitosEtapa — las reglas de negocio del wizard de 4
 *    etapas (nombre, cantidad base, al menos un ingrediente). Mismo
 *    patrón ya aplicado en Insumos (calcularSimilitud) y Producción
 *    (calcularPrecioUnitario/calcularStockAlcanza): función pura
 *    extraída del cuerpo del hook, sin cambio de comportamiento.
 *
 *    Caso límite documentado explícitamente: las etapas 3 y 4 no tienen
 *    ninguna regla de validación definida — siempre retornan null, sin
 *    importar el contenido del form. Esto es el comportamiento real del
 *    código (preparación y confirmación no se validan aquí), no un bug.
 * ------------------------------------------------------------
 */
import { describe, it, expect } from 'vitest';
import { validarRequisitosEtapa } from './useRecetaWizard';

const FORM_VALIDO = {
  nombre: 'Gelatina Mosaico',
  cantidadBase: '12',
  ingredientes: [{ insumo_id: 'ins-1', nombre: 'Harina', cantidad_requerida: '500' }],
};

describe('validarRequisitosEtapa — Etapa 1 (Información)', () => {
  it('rechaza nombre vacío', () => {
    const err = validarRequisitosEtapa(1, { ...FORM_VALIDO, nombre: '' });
    expect(err).toBe('El nombre debe tener al menos 3 caracteres.');
  });

  it('rechaza nombre con solo espacios (trim aplicado)', () => {
    const err = validarRequisitosEtapa(1, { ...FORM_VALIDO, nombre: '   ' });
    expect(err).toBe('El nombre debe tener al menos 3 caracteres.');
  });

  it('rechaza nombre de menos de 3 caracteres', () => {
    const err = validarRequisitosEtapa(1, { ...FORM_VALIDO, nombre: 'Ab' });
    expect(err).toBe('El nombre debe tener al menos 3 caracteres.');
  });

  it('rechaza cantidadBase vacía', () => {
    const err = validarRequisitosEtapa(1, { ...FORM_VALIDO, cantidadBase: '' });
    expect(err).toBe('La cantidad base debe ser mayor a cero.');
  });

  it('rechaza cantidadBase "0"', () => {
    const err = validarRequisitosEtapa(1, { ...FORM_VALIDO, cantidadBase: '0' });
    expect(err).toBe('La cantidad base debe ser mayor a cero.');
  });

  it('rechaza cantidadBase negativa', () => {
    const err = validarRequisitosEtapa(1, { ...FORM_VALIDO, cantidadBase: '-5' });
    expect(err).toBe('La cantidad base debe ser mayor a cero.');
  });

  it('acepta un form completamente válido', () => {
    expect(validarRequisitosEtapa(1, FORM_VALIDO)).toBeNull();
  });
});

describe('validarRequisitosEtapa — Etapa 2 (Ingredientes)', () => {
  it('rechaza si no hay ningún ingrediente agregado', () => {
    const err = validarRequisitosEtapa(2, { ...FORM_VALIDO, ingredientes: [] });
    expect(err).toBe('Agrega al menos un ingrediente antes de continuar.');
  });

  it('acepta si hay al menos un ingrediente', () => {
    expect(validarRequisitosEtapa(2, FORM_VALIDO)).toBeNull();
  });

  it('rechaza un ingrediente con cantidad_requerida vacía (DT-CANTIDAD-INGREDIENTE-VACIA)', () => {
    const form = {
      ...FORM_VALIDO,
      ingredientes: [{ insumo_id: 'ins-1', nombre: 'Harina', cantidad_requerida: '' }],
    };
    const err = validarRequisitosEtapa(2, form);
    expect(err).toBe('Falta la cantidad de "Harina".');
  });

  it('rechaza un ingrediente con cantidad_requerida en cero', () => {
    const form = {
      ...FORM_VALIDO,
      ingredientes: [{ insumo_id: 'ins-1', nombre: 'Harina', cantidad_requerida: '0' }],
    };
    const err = validarRequisitosEtapa(2, form);
    expect(err).toBe('Falta la cantidad de "Harina".');
  });

  it('acepta múltiples ingredientes si TODOS tienen cantidad_requerida válida', () => {
    const form = {
      ...FORM_VALIDO,
      ingredientes: [
        { insumo_id: 'ins-1', nombre: 'Harina', cantidad_requerida: '500' },
        { insumo_id: 'ins-2', nombre: 'Azúcar', cantidad_requerida: '200' },
      ],
    };
    expect(validarRequisitosEtapa(2, form)).toBeNull();
  });

  it('rechaza si el PRIMER ingrediente está OK pero el SEGUNDO no tiene cantidad', () => {
    const form = {
      ...FORM_VALIDO,
      ingredientes: [
        { insumo_id: 'ins-1', nombre: 'Harina', cantidad_requerida: '500' },
        { insumo_id: 'ins-2', nombre: 'Azúcar', cantidad_requerida: '' },
      ],
    };
    const err = validarRequisitosEtapa(2, form);
    expect(err).toBe('Falta la cantidad de "Azúcar".');
  });
});

describe('validarRequisitosEtapa — Etapas 3 y 4 (sin reglas definidas)', () => {
  it('etapa 3 siempre retorna null, incluso con form inválido', () => {
    const formInvalido = { nombre: '', cantidadBase: '', ingredientes: [] };
    expect(validarRequisitosEtapa(3, formInvalido)).toBeNull();
  });

  it('etapa 4 siempre retorna null, incluso con form inválido', () => {
    const formInvalido = { nombre: '', cantidadBase: '', ingredientes: [] };
    expect(validarRequisitosEtapa(4, formInvalido)).toBeNull();
  });
});
/* [END OF MODIFICATION]: +4 casos nuevos (14 total) — cubren
   DT-CANTIDAD-INGREDIENTE-VACIA (bug real encontrado en auditoría de
   RBAC de registrar_receta: el wizard dejaba avanzar con cantidad_requerida
   vacía/cero, causando un error crudo de PostgreSQL por constraint NOT
   NULL en receta_ingredientes en vez de una validación clara). Incluye
   caso de "segundo ingrediente sin cantidad" para confirmar que el find()
   recorre TODO el array, no solo el primer elemento. */
