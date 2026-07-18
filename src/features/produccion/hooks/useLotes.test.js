/* [FILE]: src/features/produccion/hooks/useLotes.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — sexto test del proyecto, primer nivel puro de M05 Producción (lotes)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Tests de filtrarLotesPorEstado. Cubre la
 *    segmentación real usada en producción: ESTADOS_ACTIVOS
 *    ('sin_ventas','venta_parcial','vencido') vs ESTADOS_HISTORIAL
 *    ('vendido','perdida_total','reincorporado'). Un lote 'vencido'
 *    debe aparecer SOLO en activos, nunca en historial — es la regla
 *    de negocio que separa TabProduccionActiva.jsx de TabHistorial.jsx.
 * ------------------------------------------------------------
 */
import { describe, it, expect } from 'vitest';
import { filtrarLotesPorEstado } from './useLotes';

const ESTADOS_ACTIVOS   = ['sin_ventas', 'venta_parcial', 'vencido'];
const ESTADOS_HISTORIAL = ['vendido', 'perdida_total', 'reincorporado'];

const LOTES_MOCK = [
  { id: 'l1', estado: 'sin_ventas' },
  { id: 'l2', estado: 'venta_parcial' },
  { id: 'l3', estado: 'vencido' },
  { id: 'l4', estado: 'vendido' },
  { id: 'l5', estado: 'perdida_total' },
  { id: 'l6', estado: 'reincorporado' },
];

describe('filtrarLotesPorEstado', () => {
  it('retorna array vacío si lotes está vacío', () => {
    expect(filtrarLotesPorEstado([], ESTADOS_ACTIVOS)).toEqual([]);
  });

  it('filtra correctamente los lotes activos (sin_ventas, venta_parcial, vencido)', () => {
    const result = filtrarLotesPorEstado(LOTES_MOCK, ESTADOS_ACTIVOS);
    expect(result.map(l => l.id)).toEqual(['l1', 'l2', 'l3']);
  });

  it('filtra correctamente los lotes de historial (vendido, perdida_total, reincorporado)', () => {
    const result = filtrarLotesPorEstado(LOTES_MOCK, ESTADOS_HISTORIAL);
    expect(result.map(l => l.id)).toEqual(['l4', 'l5', 'l6']);
  });

  it('un lote "vencido" aparece en activos pero NUNCA en historial (regla de negocio)', () => {
    const enActivos   = filtrarLotesPorEstado(LOTES_MOCK, ESTADOS_ACTIVOS).some(l => l.estado === 'vencido');
    const enHistorial = filtrarLotesPorEstado(LOTES_MOCK, ESTADOS_HISTORIAL).some(l => l.estado === 'vencido');
    expect(enActivos).toBe(true);
    expect(enHistorial).toBe(false);
  });

  it('activos ∩ historial es vacío — ningún lote debería duplicarse entre ambas vistas', () => {
    const idsActivos   = new Set(filtrarLotesPorEstado(LOTES_MOCK, ESTADOS_ACTIVOS).map(l => l.id));
    const idsHistorial = new Set(filtrarLotesPorEstado(LOTES_MOCK, ESTADOS_HISTORIAL).map(l => l.id));
    const interseccion = [...idsActivos].filter(id => idsHistorial.has(id));
    expect(interseccion).toEqual([]);
  });

  it('un estado desconocido (no listado en ninguna categoría) no aparece en ninguna vista', () => {
    const conEstadoRaro = [...LOTES_MOCK, { id: 'l7', estado: 'estado_no_documentado' }];
    const activos   = filtrarLotesPorEstado(conEstadoRaro, ESTADOS_ACTIVOS);
    const historial = filtrarLotesPorEstado(conEstadoRaro, ESTADOS_HISTORIAL);
    expect(activos.find(l => l.id === 'l7')).toBeUndefined();
    expect(historial.find(l => l.id === 'l7')).toBeUndefined();
  });

  it('no muta el array original', () => {
    const copia = [...LOTES_MOCK];
    filtrarLotesPorEstado(LOTES_MOCK, ESTADOS_ACTIVOS);
    expect(LOTES_MOCK).toEqual(copia);
  });
});
/* [END OF MODIFICATION]: sexto test del proyecto — 7 casos cubriendo
   filtrarLotesPorEstado, incluyendo la regla de negocio crítica de que
   'vencido' vive solo en activos y nunca se solapa con historial. */