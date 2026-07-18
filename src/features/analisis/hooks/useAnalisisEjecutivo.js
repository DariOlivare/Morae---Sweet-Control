/* [FILE]: src/features/analisis/hooks/useAnalisisEjecutivo.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — cierre de backlog UX #3: persistir filtro en localStorage
*/
import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/shared/components/Toast';
import { fetchAnalisisEjecutivo } from '../services/analisisService';
import { calcularRangoFechas } from '../utils/rangoFechas';
import { RANGO_DEFAULT, ANALISIS_FILTROS_KEY } from '../constants';

/** Lee filtros persistidos — fail-safe: cualquier dato corrupto o
 *  ausente cae a los defaults de siempre, sin romper el mount. */
const leerFiltrosGuardados = () => {
  try {
    const raw = localStorage.getItem(ANALISIS_FILTROS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      preset:       parsed.preset ?? RANGO_DEFAULT,
      customFechas: parsed.customFechas ?? { desde: '', hasta: '' },
      categoria:    parsed.categoria ?? 'Todos',
    };
  } catch {
    return null;
  }
};

export function useAnalisisEjecutivo() {
  const { toast } = useToast();
  const guardados = leerFiltrosGuardados();

  const [preset, setPreset]             = useState(guardados?.preset ?? RANGO_DEFAULT);
  const [customFechas, setCustomFechas] = useState(guardados?.customFechas ?? { desde: '', hasta: '' });
  const [categoria, setCategoria]       = useState(guardados?.categoria ?? 'Todos');
  const [datos, setDatos]               = useState(null);
  const [loading, setLoading]           = useState(true);

  const { desde, hasta } = calcularRangoFechas(preset, customFechas);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAnalisisEjecutivo(desde, hasta, categoria);
      setDatos(data);
    } catch (err) {
      toast.error(err.message || 'Error al cargar el análisis ejecutivo.');
    } finally {
      setLoading(false);
    }
  }, [desde, hasta, categoria, toast]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch real (patrón estándar); cargar() marca loading=true como primer paso de una operación async, no derivación síncrona de estado
  useEffect(() => { cargar(); }, [cargar]);

  // Persiste filtros en cada cambio — mismo criterio que sc_active_module
  // (App.jsx). No persiste `datos`/`loading`, solo la selección del usuario.
  useEffect(() => {
    try {
      localStorage.setItem(ANALISIS_FILTROS_KEY, JSON.stringify({ preset, customFechas, categoria }));
    } catch { /* localStorage no disponible — ignorar silenciosamente */ }
  }, [preset, customFechas, categoria]);

  return {
    preset, setPreset,
    customFechas, setCustomFechas,
    categoria, setCategoria,
    desde, hasta,
    datos, loading,
    recargar: cargar,
  };
}
/* [END OF MODIFICATION]: agrega leerFiltrosGuardados() (init) + useEffect
   de persistencia. Resto del hook (cargar, deltas, exposición de recargar)
   sin cambios de comportamiento. */