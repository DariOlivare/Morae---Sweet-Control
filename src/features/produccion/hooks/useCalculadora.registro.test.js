/* [FILE]: src/features/produccion/hooks/useCalculadora.registro.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — tercer test del proyecto, primer nivel con mocks de servicio
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Test de ejecutarRegistroLote — el flujo de mayor
 *    riesgo real de useCalculadora, porque en producción inserta una
 *    fila en lotes_produccion y descuenta inventario de verdad. Cubre
 *    la guarda de seguridad: si stockAlcanza es false, registrarLote()
 *    NUNCA debe llamarse.
 *
 *    Archivo separado de useCalculadora.test.js (no agregado al mismo
 *    archivo) porque este nivel requiere mocks de módulos completos
 *    (produccionService, useToast) — diferente naturaleza de setup que
 *    los tests de funciones puras, mejor mantenerlos separados para
 *    que un test de cálculo puro no dependa de entender mocks de red.
 * ------------------------------------------------------------
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCalculadora } from './useCalculadora';
import * as produccionService from '../services/produccionService';

// ── Mocks ──────────────────────────────────────────────────────────
// Mockeamos las 4 funciones que useCalculadora importa de
// produccionService, aunque este test puntual solo necesite verificar
// verificarStock/calcularCosto/registrarLote — fetchRecetasActivas
// también se mockea para mantener el mock fiel a la superficie real
// del módulo y evitar sorpresas si el hook la referencia en otro punto.
vi.mock('../services/produccionService', () => ({
  fetchRecetasActivas: vi.fn(),
  verificarStock:      vi.fn(),
  calcularCosto:       vi.fn(),
  registrarLote:       vi.fn(),
}));

const mockToast = { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() };
vi.mock('@/shared/components/Toast', () => ({
  useToast: () => ({ toast: mockToast }),
}));

const RECETA_MOCK = {
  id: 'receta-1',
  nombre: 'Gelatina Mosaico',
  cantidad_base: 12,
  icono: '🫙',
};

describe('useCalculadora — ejecutarRegistroLote (guarda de stock)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('NO llama a registrarLote si el stock no alcanza, y retorna null', async () => {
    // Arrange: verificarStock devuelve un ingrediente que NO alcanza
    produccionService.verificarStock.mockResolvedValue([
      { insumo_id: 'ins-1', alcanza: false },
    ]);
    produccionService.calcularCosto.mockResolvedValue([
      { costo_por_unidad: 100, costo_total_produccion: 1200 },
    ]);

    const { result } = renderHook(() => useCalculadora());

    // Act: seleccionar receta — dispara recalcular() internamente,
    // que llama verificarStock/calcularCosto (mockeados) en paralelo
    await act(async () => {
      await result.current.seleccionarReceta(RECETA_MOCK);
    });

    // Confirmar precondición: el hook calculó stockAlcanza === false
    // (ya cubierto por calcularStockAlcanza en el test anterior — aquí
    // confirmamos que el HOOK lo propaga correctamente, no solo la función pura)
    expect(result.current.stockAlcanza).toBe(false);

    // Act: intentar registrar el lote de todas formas
    let resultado;
    await act(async () => {
      resultado = await result.current.ejecutarRegistroLote();
    });

    // Assert: la guarda de seguridad bloqueó el registro
    expect(resultado).toBeNull();
    expect(produccionService.registrarLote).not.toHaveBeenCalled();
    expect(mockToast.error).toHaveBeenCalledWith('Stock insuficiente para registrar este lote');
  });

  it('SÍ llama a registrarLote cuando el stock alcanza', async () => {
    produccionService.verificarStock.mockResolvedValue([
      { insumo_id: 'ins-1', alcanza: true },
    ]);
    produccionService.calcularCosto.mockResolvedValue([
      { costo_por_unidad: 100, costo_total_produccion: 1200 },
    ]);
    produccionService.registrarLote.mockResolvedValue({
      lote_id: 'lote-1', codigo_lote: 'LT-0624-01', costo_total: 1200, estado: 'sin_ventas',
    });

    const { result } = renderHook(() => useCalculadora());

    await act(async () => {
      await result.current.seleccionarReceta(RECETA_MOCK);
    });

    expect(result.current.stockAlcanza).toBe(true);

    let resultado;
    await act(async () => {
      resultado = await result.current.ejecutarRegistroLote();
    });

    expect(resultado).not.toBeNull();
    expect(produccionService.registrarLote).toHaveBeenCalledTimes(1);
    expect(mockToast.success).toHaveBeenCalled();
  });
});
/* [END OF MODIFICATION]: tercer test del proyecto — primer nivel con
   mocks de servicio. Cubre la guarda de seguridad real que protege
   contra registrar lotes sin stock suficiente. NO se pudo ejecutar en
   sandbox (sin acceso a red para instalar el entorno completo de
   Vitest+RTL) — requiere verificación real del Tech Lead antes de
   confiar en que pasa. */