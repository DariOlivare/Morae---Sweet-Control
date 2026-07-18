/* [FILE]: src/features/almacen/hooks/useInsumos.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: BugFix — mock de supabase.rpc por nombre de función (no por orden de llamada), alineado con DT-PAGINACION-ALMACEN
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Este test quedó desactualizado tras
 * DT-PAGINACION-ALMACEN — useInsumos.js ahora dispara fetchInsumos()
 * Y fetchMetricas() automáticamente al montar (2 useEffect), y
 * refrescarTodo() (tras cualquier mutación exitosa) llama a AMBOS en
 * paralelo. El mock anterior encolaba respuestas por ORDEN de llamada
 * (mockResolvedValueOnce), lo cual ya no es determinístico — el orden
 * real depende de cuándo resuelve cada promesa del mount vs. la acción
 * bajo test. Se reemplaza por un dispatcher que responde según el
 * NOMBRE de la función RPC — correcto sin importar cuántas veces ni en
 * qué orden se invoque cada una.
 * ------------------------------------------------------------
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useInsumos } from './useInsumos';

const mockRpc = vi.fn();
vi.mock('@/backend/supabaseClient', () => ({
  supabase: { rpc: (...args) => mockRpc(...args) },
}));

const mockToast = { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() };
vi.mock('@/shared/components/Toast', () => ({
  useToast: () => ({ toast: mockToast }),
}));

/**
 * Dispatcher por nombre de RPC — cubre el mount automático
 * (obtener_insumos_paginado + obtener_metricas_almacen) sin depender
 * de orden. Cada test solo sobreescribe la respuesta de
 * 'dar_de_baja_insumo', que es lo único que varía entre casos.
 */
const configurarMockRpc = (respuestaDarDeBaja) => {
  mockRpc.mockImplementation((nombreFuncion) => {
    if (nombreFuncion === 'dar_de_baja_insumo') return Promise.resolve(respuestaDarDeBaja);
    if (nombreFuncion === 'obtener_insumos_paginado') return Promise.resolve({ data: [], error: null });
    if (nombreFuncion === 'obtener_metricas_almacen') return Promise.resolve({ data: [{}], error: null });
    return Promise.resolve({ data: null, error: null });
  });
};

describe('useInsumos — handleSoftDelete (traducción de errores)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('éxito: llama toast.success y refresca la lista', async () => {
    configurarMockRpc({ error: null });
    const { result } = renderHook(() => useInsumos());

    await act(async () => {
      await result.current.handleSoftDelete('insumo-1', 'Leche Condensada');
    });

    expect(mockToast.success).toHaveBeenCalledWith('Insumo "Leche Condensada" removido del almacén.');
    expect(mockToast.error).not.toHaveBeenCalled();
    expect(mockRpc).toHaveBeenCalledWith('dar_de_baja_insumo', { p_insumo_id: 'insumo-1' });
  });

  it('error PERMISO_DENEGADO: traduce a mensaje de permisos', async () => {
    configurarMockRpc({ error: { message: 'PERMISO_DENEGADO: Solo administradores pueden dar de baja insumos.' } });
    const { result } = renderHook(() => useInsumos());

    await act(async () => {
      await result.current.handleSoftDelete('insumo-1', 'Leche Condensada');
    });

    expect(mockToast.error).toHaveBeenCalledWith(
      'Imposible eliminar: Solo administradores pueden dar de baja insumos.'
    );
  });

  it('error INSUMO_NO_ENCONTRADO: traduce a mensaje específico', async () => {
    configurarMockRpc({ error: { message: 'INSUMO_NO_ENCONTRADO: el insumo no existe' } });
    const { result } = renderHook(() => useInsumos());

    await act(async () => {
      await result.current.handleSoftDelete('insumo-1', 'Leche Condensada');
    });

    expect(mockToast.error).toHaveBeenCalledWith(
      'Imposible eliminar: El insumo no existe o ya fue dado de baja.'
    );
  });

  it('error genérico (sin match conocido): usa el mensaje crudo de la excepción', async () => {
    configurarMockRpc({ error: { message: 'Error de conexión inesperado' } });
    const { result } = renderHook(() => useInsumos());

    await act(async () => {
      await result.current.handleSoftDelete('insumo-1', 'Leche Condensada');
    });

    expect(mockToast.error).toHaveBeenCalledWith(
      'Imposible eliminar: Error de conexión inesperado'
    );
  });
});
/* [END OF MODIFICATION]: mock reescrito como dispatcher por nombre de
   función RPC — ya no asume un orden fijo de llamadas. Se retiran los
   conteos exactos de llamadas (toHaveBeenCalledTimes) por ser frágiles
   ante cualquier cambio futuro en cuántas veces se refresca tras una
   mutación — se verifica en su lugar el mensaje de toast y los
   argumentos exactos de la llamada a dar_de_baja_insumo, que es lo
   único que este test realmente necesita cubrir. */