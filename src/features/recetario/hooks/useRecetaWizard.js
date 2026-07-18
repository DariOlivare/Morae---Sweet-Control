/* [FILE]: src/features/recetario/hooks/useRecetaWizard.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: BugFix — reemplaza useRef por useState (React 19 no permite leer ref.current durante render/useMemo)
*/
import { useState, useCallback, useMemo } from 'react';
import { useToast } from '@/shared/components/Toast';
import {
  registrarReceta, actualizarMetadatosReceta, subirImagenReceta,
  fetchIngredientesReceta, convertirVarianteReceta,
} from '@/services/recetasService';
import { FORM_INICIAL } from '../constants';
import { useBorradorReceta } from './useBorradorReceta';
import { useSugerenciaIA } from './useSugerenciaIA';
import { parseSupabaseError } from '@/shared/utils/parseSupabaseError';
import {
  agregarIngrediente as agregarIngredientePuro,
  actualizarCantidadIngrediente,
  eliminarIngrediente as eliminarIngredientePuro,
  normalizarIngredientesEdicion,
} from '../utils/wizardIngredientes';
import { hayDiferenciaIngredientes } from '../utils/diffVarianteReceta';

export const validarRequisitosEtapa = (etapa, form) => {
  if (etapa === 1) {
    if (!form.nombre.trim() || form.nombre.trim().length < 3)
      return 'El nombre debe tener al menos 3 caracteres.';
    if (!form.cantidadBase || parseFloat(form.cantidadBase) <= 0)
      return 'La cantidad base debe ser mayor a cero.';
  }
  if (etapa === 2) {
    if (form.ingredientes.length === 0)
      return 'Agrega al menos un ingrediente antes de continuar.';
    const ingredienteSinCantidad = form.ingredientes.find(
      ing => !ing.cantidad_requerida || parseFloat(ing.cantidad_requerida) <= 0
    );
    if (ingredienteSinCantidad)
      return `Falta la cantidad de "${ingredienteSinCantidad.nombre}".`;
  }
  return null;
};

export const useRecetaWizard = ({ cargarDatos }) => {
  const [isDrawerOpen, setIsDrawerOpen]         = useState(false);
  const [wizardEtapa, setWizardEtapa]           = useState(1);
  const [form, setForm]                         = useState(FORM_INICIAL);
  const [modoEdicion, setModoEdicion]           = useState(false);
  const [recetaEditandoId, setRecetaEditandoId] = useState(null);
  const [actionLoading, setActionLoading]       = useState(false);
  const { toast } = useToast();

  // Snapshot de ingredientes ORIGINALES al entrar en edición — state
  // (no ref: React 19 no permite leer ref.current durante render, y
  // hayVarianteDetectada necesita leer este valor dentro de un useMemo).
  const [recetaOriginalIngredientes, setRecetaOriginalIngredientes] = useState([]);

  const { borrador, guardarBorrador, limpiarBorrador } = useBorradorReceta();

  const {
    sugiriendoIA, sugerenciaPendiente,
    solicitarSugerenciaIA, confirmarSobrescrituraIA, cancelarSobrescrituraIA,
  } = useSugerenciaIA({ modoEdicion, recetaEditandoId, form, setForm });

  const abrirNuevo = useCallback(() => {
    setModoEdicion(false); setRecetaEditandoId(null);
    setRecetaOriginalIngredientes([]);
    setForm(FORM_INICIAL); setWizardEtapa(1);
    setIsDrawerOpen(true);
  }, []);

  const abrirEdicion = useCallback(async (receta) => {
    setModoEdicion(true); setRecetaEditandoId(receta.id);
    setForm({
      nombre:           receta.nombre,
      icono:            receta.icono || '🍰',
      colorAcento:      receta.color_acento || '#C18276',
      tipoPresentacion: receta.tipo_presentacion || 'sin_envase',
      categoria:        receta.categoria || 'Repostería',
      cantidadBase:     receta.cantidad_base?.toString() || '',
      preparacion:      receta.preparacion || '',
      ingredientes:     [],
      imagenUrl:        receta.imagen_url || null,
    });
    setRecetaOriginalIngredientes([]);
    setWizardEtapa(1); setIsDrawerOpen(true);

    try {
      const filas = await fetchIngredientesReceta(receta.id);
      const ingredientesNormalizados = normalizarIngredientesEdicion(filas);
      setRecetaOriginalIngredientes(ingredientesNormalizados);
      setForm(prev => ({ ...prev, ingredientes: ingredientesNormalizados }));
    } catch (err) {
      console.error('[useRecetaWizard] No se pudieron cargar los ingredientes de la receta:', err.message);
    }
  }, []);

  const reanudarBorrador = useCallback(() => {
    if (!borrador) return;
    const { _etapa, ...formData } = borrador;
    setForm(formData); setWizardEtapa(_etapa || 1);
    setModoEdicion(false); setRecetaEditandoId(null);
    setRecetaOriginalIngredientes([]);
    setIsDrawerOpen(true);
  }, [borrador]);

  const cerrarDrawer = useCallback(() => {
    setIsDrawerOpen(false); setWizardEtapa(1);
  }, []);

  const hayVarianteDetectada = useMemo(() => {
    if (!modoEdicion) return false;
    return hayDiferenciaIngredientes(recetaOriginalIngredientes, form.ingredientes);
  }, [modoEdicion, recetaOriginalIngredientes, form.ingredientes]);

  const validarEtapa = useCallback((etapa) => validarRequisitosEtapa(etapa, form), [form]);

  const avanzarEtapa = useCallback(() => {
    const err = validarEtapa(wizardEtapa);
    if (err) { toast.warning(err); return; }
    const siguiente = wizardEtapa + 1;
    guardarBorrador(form, siguiente);
    setWizardEtapa(siguiente);
  }, [wizardEtapa, form, validarEtapa, guardarBorrador, toast]);

  const retrocederEtapa = useCallback(() =>
    setWizardEtapa(e => Math.max(1, e - 1)), []);

  const handleFormChange = useCallback((campo, valor) =>
    setForm(prev => ({ ...prev, [campo]: valor })), []);

  const agregarIngrediente = useCallback((insumo) => {
    setForm(prev => ({ ...prev, ingredientes: agregarIngredientePuro(prev.ingredientes, insumo) }));
  }, []);

  const actualizarCantidadIng = useCallback((insumoId, valor) => {
    setForm(prev => ({ ...prev, ingredientes: actualizarCantidadIngrediente(prev.ingredientes, insumoId, valor) }));
  }, []);

  const eliminarIngrediente = useCallback((insumoId) => {
    setForm(prev => ({ ...prev, ingredientes: eliminarIngredientePuro(prev.ingredientes, insumoId) }));
  }, []);

  const handleGuardar = useCallback(async (esBorrador = false) => {
    setActionLoading(true);
    try {
      if (modoEdicion && recetaEditandoId) {
        await actualizarMetadatosReceta(recetaEditandoId, {
          nombre: form.nombre, icono: form.icono,
          colorAcento: form.colorAcento, tipoPresentacion: form.tipoPresentacion,
          categoria: form.categoria, preparacion: form.preparacion,
        });
        toast.success(`Receta "${form.nombre}" actualizada.`);
      } else {
        await registrarReceta(form, esBorrador);
        toast.success(esBorrador
          ? `Borrador "${form.nombre}" guardado.`
          : `Receta "${form.nombre}" guardada en el recetario.`);
      }
      limpiarBorrador();
      await cargarDatos();
      setTimeout(cerrarDrawer, 700);
    } catch (err) {
      toast.error(parseSupabaseError(err.message, 'recetario'));
    } finally {
      setActionLoading(false);
    }
  }, [modoEdicion, recetaEditandoId, form, cargarDatos, cerrarDrawer, limpiarBorrador, toast]);

  const handleCrearVariante = useCallback(async (nuevoNombre) => {
    if (!recetaEditandoId) return false;
    setActionLoading(true);
    try {
      await convertirVarianteReceta(recetaEditandoId, nuevoNombre, form.ingredientes);
      toast.success(`Variante "${nuevoNombre}" creada — la receta original se conservó intacta.`);
      limpiarBorrador();
      await cargarDatos();
      setTimeout(cerrarDrawer, 700);
      return true;
    } catch (err) {
      toast.error(parseSupabaseError(err.message, 'recetario'));
      return false;
    } finally {
      setActionLoading(false);
    }
  }, [recetaEditandoId, form.ingredientes, cargarDatos, cerrarDrawer, limpiarBorrador, toast]);

  const subirImagenMorae = useCallback(async (file) => {
    if (!recetaEditandoId) return;
    setActionLoading(true);
    try {
      const publicUrl = await subirImagenReceta(recetaEditandoId, file);
      await actualizarMetadatosReceta(recetaEditandoId, { imagenUrl: publicUrl });
      setForm(prev => ({ ...prev, imagenUrl: publicUrl }));
      toast.success('Imagen actualizada.');
      await cargarDatos();
    } catch (err) {
      toast.error(err.message || 'Error al subir la imagen.');
    } finally {
      setActionLoading(false);
    }
  }, [recetaEditandoId, cargarDatos, toast]);

  return {
    isDrawerOpen, wizardEtapa, form, modoEdicion, borrador, actionLoading,
    hayVarianteDetectada,
    abrirNuevo, abrirEdicion, reanudarBorrador, cerrarDrawer, limpiarBorrador,
    avanzarEtapa, retrocederEtapa,
    handleFormChange, agregarIngrediente, actualizarCantidadIng, eliminarIngrediente,
    handleGuardar, handleCrearVariante,
    handleImagenUpload: subirImagenMorae,
    sugiriendoIA,
    sugerenciaPendiente,
    solicitarSugerenciaIA,
    confirmarSobrescrituraIA,
    cancelarSobrescrituraIA,
  };
};
/* [END OF MODIFICATION]: useRecetaWizard.js v4 — reemplaza useRef por
   useState para recetaOriginalIngredientes, resolviendo "Cannot access
   refs during render" de React 19. Resto de la lógica idéntica a v3. */