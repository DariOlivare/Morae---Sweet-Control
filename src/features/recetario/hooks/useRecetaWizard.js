/* [FILE]: src/features/recetario/hooks/useRecetaWizard.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module recetario/hooks/useRecetaWizard
 * @description Gestiona el estado del wizard de 4 etapas para
 * crear y editar recetas. Incluye borradores en sessionStorage.
 *
 * @param {{ cargarDatos: Function }} deps
 */
import { useState, useCallback } from 'react';
import { useToast } from '@/shared/components/Toast';
import { registrarReceta, actualizarMetadatosReceta } from '@/services/recetasService';
import { FORM_INICIAL, BORRADOR_KEY } from '../constants';

const guardarBorrador = (formData, etapa) => {
  try { sessionStorage.setItem(BORRADOR_KEY, JSON.stringify({ ...formData, _etapa: etapa })); }
  catch { /* ignorar */ }
};

export const useRecetaWizard = ({ cargarDatos }) => {
  const [isDrawerOpen, setIsDrawerOpen]         = useState(false);
  const [wizardEtapa, setWizardEtapa]           = useState(1);
  const [form, setForm]                         = useState(FORM_INICIAL);
  const [modoEdicion, setModoEdicion]           = useState(false);
  const [recetaEditandoId, setRecetaEditandoId] = useState(null);
  const [borrador, setBorrador]                 = useState(() => {
    try { const r = sessionStorage.getItem(BORRADOR_KEY); return r ? JSON.parse(r) : null; }
    catch { return null; }
  });
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();

  // ── BORRADOR ──────────────────────────────────────────────────
  const limpiarBorrador = useCallback(() => {
    try { sessionStorage.removeItem(BORRADOR_KEY); } catch { /* ignorar */ }
    setBorrador(null);
  }, []);

  // ── APERTURA ──────────────────────────────────────────────────
  const abrirNuevo = useCallback(() => {
    setModoEdicion(false); setRecetaEditandoId(null);
    setForm(FORM_INICIAL); setWizardEtapa(1);
    setIsDrawerOpen(true);
  }, []);

  const abrirEdicion = useCallback((receta) => {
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
    });
    setWizardEtapa(1); setIsDrawerOpen(true);
  }, []);

  const reanudarBorrador = useCallback(() => {
    if (!borrador) return;
    const { _etapa, ...formData } = borrador;
    setForm(formData); setWizardEtapa(_etapa || 1);
    setModoEdicion(false); setRecetaEditandoId(null);
    setIsDrawerOpen(true);
  }, [borrador]);

  const cerrarDrawer = useCallback(() => {
    setIsDrawerOpen(false); setWizardEtapa(1);
  }, []);

  // ── NAVEGACIÓN ────────────────────────────────────────────────
  const validarEtapa = useCallback((etapa) => {
    if (etapa === 1) {
      if (!form.nombre.trim() || form.nombre.trim().length < 3)
        return 'El nombre debe tener al menos 3 caracteres.';
      if (!form.cantidadBase || parseFloat(form.cantidadBase) <= 0)
        return 'La cantidad base debe ser mayor a cero.';
    }
    if (etapa === 2 && form.ingredientes.length === 0)
      return 'Agrega al menos un ingrediente antes de continuar.';
    return null;
  }, [form]);

  const avanzarEtapa = useCallback(() => {
    const err = validarEtapa(wizardEtapa);
    if (err) { toast.warning(err); return; }
    const siguiente = wizardEtapa + 1;
    guardarBorrador(form, siguiente);
    setWizardEtapa(siguiente);
  }, [wizardEtapa, form, validarEtapa, toast]);

  const retrocederEtapa = useCallback(() =>
    setWizardEtapa(e => Math.max(1, e - 1)), []);

  // ── FORM HANDLERS ─────────────────────────────────────────────
  const handleFormChange = useCallback((campo, valor) =>
    setForm(prev => ({ ...prev, [campo]: valor })), []);

  const agregarIngrediente = useCallback((insumo) => {
    setForm(prev => {
      if (prev.ingredientes.find(i => i.insumo_id === insumo.id)) return prev;
      return {
        ...prev,
        ingredientes: [...prev.ingredientes, {
          insumo_id:          insumo.id,
          nombre:             insumo.nombre,
          icono:              insumo.icono,
          unidad_medida:      insumo.unidad_medida,
          cantidad_requerida: '',
          stock_disponible:   insumo.cantidad_comprada,
        }],
      };
    });
  }, []);

  const actualizarCantidadIng = useCallback((insumoId, valor) =>
    setForm(prev => ({
      ...prev,
      ingredientes: prev.ingredientes.map(i =>
        i.insumo_id === insumoId ? { ...i, cantidad_requerida: valor } : i),
    })), []);

  const eliminarIngrediente = useCallback((insumoId) =>
    setForm(prev => ({
      ...prev,
      ingredientes: prev.ingredientes.filter(i => i.insumo_id !== insumoId),
    })), []);

  // ── SUBMIT ────────────────────────────────────────────────────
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
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  }, [modoEdicion, recetaEditandoId, form, cargarDatos, cerrarDrawer, limpiarBorrador, toast]);

  return {
    isDrawerOpen, wizardEtapa, form, modoEdicion, borrador, actionLoading,
    abrirNuevo, abrirEdicion, reanudarBorrador, cerrarDrawer, limpiarBorrador,
    avanzarEtapa, retrocederEtapa,
    handleFormChange, agregarIngrediente, actualizarCantidadIng, eliminarIngrediente,
    handleGuardar,
  };
};
/* [END OF MODIFICATION]: Hook del wizard de recetas — 4 etapas + borradores */