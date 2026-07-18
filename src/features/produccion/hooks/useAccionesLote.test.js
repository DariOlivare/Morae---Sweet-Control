/* [FILE]: src/features/produccion/hooks/useAccionesLote.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — octavo test del proyecto, mock de produccionService
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Tests de handleRegistrarVenta y
 *    handleResolverVencido — las 2 acciones que en producción
 *    modifican inventario y estado real de un lote. Mismo patrón de
 *    mock que useCalculadora.registro.test.js: mock del módulo de
 *    servicio dedicado (produccionService), no de supabase directo.
 *
 *    Cobertura deliberada:
 *    - Mensaje de éxito DISTINTO según si el lote quedó 'vendido' vs
 *      venta parcial (rama condicional real en el código).
 *    - Mensaje de éxito/warning DISTINTO según tipoResolucion
 *      ('reincorporar' → success, 'perdida_total' → warning).
 *    - loadingPorLote se limpia (false) en el finally incluso si el
 *      servicio lanza error.
 *    - onLoteActualizado se invoca con el payload correcto en éxito, y
 *      NO se invoca en error.
 * ------------------------------------------------------------
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAccionesLote } from './useAccionesLote';
import * as produccionService from '../services/produccionService';

vi.mock('../services/produccionService', () => ({
  registrarVenta:      vi.fn(),
  resolverLoteVencido: vi.fn(),
}));

const mockToast = { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() };
vi.mock('@/shared/components/Toast', () => ({
  useToast: () => ({ toast: mockToast }),
}));

describe('useAccionesLote — handleRegistrarVenta', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('éxito con venta total: muestra el mensaje de "vendido completamente"', async () => {
    produccionService.registrarVenta.mockResolvedValue({
      unidades_vendidas: 12, nuevo_estado: 'vendido',
    });
    const onLoteActualizado = vi.fn();
    const { result } = renderHook(() => useAccionesLote({ onLoteActualizado }));

    let resultado;
    await act(async () => {
      resultado = await result.current.handleRegistrarVenta('lote-1', 12);
    });

    expect(resultado).toEqual({ unidades_vendidas: 12, nuevo_estado: 'vendido' });
    expect(mockToast.success).toHaveBeenCalledWith('¡Lote vendido completamente! 🎉');
    expect(onLoteActualizado).toHaveBeenCalledWith('lote-1', { unidades_vendidas: 12, estado: 'vendido' });
  });

  it('éxito con venta parcial: muestra el mensaje de unidades registradas, no el de "vendido"', async () => {
    produccionService.registrarVenta.mockResolvedValue({
      unidades_vendidas: 5, nuevo_estado: 'venta_parcial',
    });
    const { result } = renderHook(() => useAccionesLote({}));

    await act(async () => {
      await result.current.handleRegistrarVenta('lote-1', 5);
    });

    expect(mockToast.success).toHaveBeenCalledWith('5 unidades registradas');
  });

  it('error: llama toast.error con el mensaje del servicio, retorna null, NO llama onLoteActualizado', async () => {
    produccionService.registrarVenta.mockRejectedValue(new Error('Stock insuficiente'));
    const onLoteActualizado = vi.fn();
    const { result } = renderHook(() => useAccionesLote({ onLoteActualizado }));

    let resultado;
    await act(async () => {
      resultado = await result.current.handleRegistrarVenta('lote-1', 100);
    });

    expect(resultado).toBeNull();
    expect(mockToast.error).toHaveBeenCalledWith('Stock insuficiente');
    expect(onLoteActualizado).not.toHaveBeenCalled();
  });

  it('loadingPorLote[loteId] vuelve a false en el finally, incluso si el servicio falla', async () => {
    produccionService.registrarVenta.mockRejectedValue(new Error('Error de red'));
    const { result } = renderHook(() => useAccionesLote({}));

    await act(async () => {
      await result.current.handleRegistrarVenta('lote-1', 3);
    });

    await waitFor(() => {
      expect(result.current.loadingPorLote['lote-1']).toBe(false);
    });
  });
});

describe('useAccionesLote — handleResolverVencido', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('reincorporar: usa toast.success (no warning) con el mensaje correcto', async () => {
    produccionService.resolverLoteVencido.mockResolvedValue({ estado_final: 'reincorporado' });
    const onLoteActualizado = vi.fn();
    const { result } = renderHook(() => useAccionesLote({ onLoteActualizado }));

    await act(async () => {
      await result.current.handleResolverVencido('lote-1', 'reincorporar');
    });

    expect(mockToast.success).toHaveBeenCalledWith('Ingredientes reincorporados al almacén');
    expect(mockToast.warning).not.toHaveBeenCalled();
    expect(onLoteActualizado).toHaveBeenCalledWith('lote-1', { estado: 'reincorporado' });
  });

  it('perdida_total: usa toast.warning (no success) con el mensaje correcto', async () => {
    produccionService.resolverLoteVencido.mockResolvedValue({ estado_final: 'perdida_total' });
    const { result } = renderHook(() => useAccionesLote({}));

    await act(async () => {
      await result.current.handleResolverVencido('lote-1', 'perdida_total');
    });

    expect(mockToast.warning).toHaveBeenCalledWith('Lote registrado como pérdida total');
    expect(mockToast.success).not.toHaveBeenCalled();
  });

  it('error: llama toast.error, retorna null, NO llama onLoteActualizado', async () => {
    produccionService.resolverLoteVencido.mockRejectedValue(new Error('No autorizado'));
    const onLoteActualizado = vi.fn();
    const { result } = renderHook(() => useAccionesLote({ onLoteActualizado }));

    let resultado;
    await act(async () => {
      resultado = await result.current.handleResolverVencido('lote-1', 'perdida_total');
    });

    expect(resultado).toBeNull();
    expect(mockToast.error).toHaveBeenCalledWith('No autorizado');
    expect(onLoteActualizado).not.toHaveBeenCalled();
  });
});
/* [END OF MODIFICATION]: octavo test del proyecto — 7 casos cubriendo
   las 2 acciones reales de useAccionesLote. NO se pudo ejecutar en
   sandbox (sin acceso a red para el entorno completo Vitest+RTL) —
   requiere verificación real del Tech Lead, mismo aviso que los tests
   anteriores de este mismo patrón (useCalculadora.registro.test.js,
   useInsumos.test.js). */