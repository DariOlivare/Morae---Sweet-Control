/* [FILE]: src/features/almacen/hooks/useInsumoForm.js
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — DT-MODULARIZACIÓN: extrae lógica anti-typo a antiTypoInsumo.js + useDeteccionDuplicados.js
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Refactor estructural — useInsumoForm.js pasó de
 *    ~280 líneas a este orquestador. La lógica anti-typo/duplicados
 *    (calcularSimilitud, detectarTypoInsumo, filtrarInsumosSimilares)
 *    vive ahora en features/almacen/utils/antiTypoInsumo.js, y su
 *    estado en features/almacen/hooks/useDeteccionDuplicados.js.
 *    Este archivo conserva 100% el resto: apertura de formulario
 *    (creación/edición), validaciones de submit, y las 2 RPCs
 *    (registrar_nuevo_insumo vía fetch directo, update directo en
 *    edición). Cero cambios de comportamiento — refactor puro de
 *    organización de archivos.
 *
 *    COMPATIBILIDAD: useInsumoForm.test.js importa `calcularSimilitud`
 *    desde este archivo (`from './useInsumoForm'`). Se re-exporta al
 *    final para no tener que tocar el test existente — mismo criterio
 *    ya aplicado en la extracción de CintaIconos.jsx/BannerAntiTypo.jsx.
 * ------------------------------------------------------------
 */
import { useState, useCallback } from 'react';
import { supabase } from '@/backend/supabaseClient';
import { useToast } from '@/shared/components/Toast';
import {
  FORM_INICIAL,
  ICONO_CATEGORIA_MAP,
  ROLES_EDITAN_FINANCIEROS,
} from '../constants';
import { useDeteccionDuplicados } from './useDeteccionDuplicados';

export const useInsumoForm = ({ insumos, fetchInsumos, userRole }) => {
  const [form, setForm]               = useState(FORM_INICIAL);
  const [original, setOriginal]       = useState(null);
  const [isFormOpen, setIsFormOpen]   = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  // DT-IMAGEN-SIN-CAMBIOS: la subida de imagen ocurre por un canal
  // aparte (handleImagenUploadInsumo en useInsumos.js, fuera de este
  // hook) que persiste directo en DB. Este hook nunca se enteraba de
  // ese cambio, así que la validación de "sin cambios" (nombre/icono/
  // unidad) daba un falso positivo aunque la imagen SÍ se hubiera
  // guardado. Esta bandera lo corrige sin tocar el flujo de subida.
  const [imagenActualizada, setImagenActualizada] = useState(false);
  const { toast } = useToast();

  const puedeEditarFinancieros = ROLES_EDITAN_FINANCIEROS.includes(userRole);

  // ── ANTI-TYPO / BÚSQUEDA EN VIVO ──────────────────────────────
  // Toda la lógica de detección vive en antiTypoInsumo.js; este hook
  // solo consume el resultado.
  const {
    typoSugerencia,
    sugerenciasFiltradas,
    evaluarNombre,
    resetDeteccion,
    dismissTypo,
    setSugerenciasFiltradas,
  } = useDeteccionDuplicados(insumos);

  // ── APERTURA MODO CREACIÓN ────────────────────────────────────
  const openCreate = useCallback(() => {
    setForm({ ...FORM_INICIAL });
    setOriginal(null);
    resetDeteccion();
    setImagenActualizada(false);
    setIsFormOpen(true);
  }, [resetDeteccion]);

  // ── APERTURA MODO EDICIÓN ─────────────────────────────────────
  const openEdit = useCallback((insumo) => {
    const data = {
      id:               insumo.id,
      nombre:           insumo.nombre,
      unidad_medida:    insumo.unidad_medida,
      icono:            insumo.icono || '🍮',
      cantidad_comprada: insumo.cantidad_comprada.toString(),
      costo_total:      insumo.costo_total.toString(),
      categoria:        insumo.categoria || 'Repostería',
      imagen_url:       insumo.imagen_url || null,
      _categoriaWarning: false,
    };
    setForm(data);
    setOriginal(data);
    resetDeteccion();
    setImagenActualizada(false);
    setIsFormOpen(true);
  }, [resetDeteccion]);

  const seleccionarSugerencia = useCallback((insumo) => {
    setSugerenciasFiltradas([]);
    openEdit(insumo);
  }, [openEdit, setSugerenciasFiltradas]);

  // ── CIERRE DEL FORMULARIO ─────────────────────────────────────
  const closeForm = useCallback(() => {
    setIsFormOpen(false);
    resetDeteccion();
    setImagenActualizada(false);
  }, [resetDeteccion]);

  /** Llamar cuando la subida de imagen (canal aparte, useInsumos.js)
   *  termina con éxito — evita el falso "sin cambios" en handleSubmit. */
  const marcarImagenActualizada = useCallback(() => {
    setImagenActualizada(true);
  }, []);

  // ── HANDLER DE INPUTS ─────────────────────────────────────────
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'nombre') {
        evaluarNombre(value, prev.id);
      }
      if (name === 'categoria' || name === 'icono') {
        const icono = name === 'icono' ? value : updated.icono;
        const cat   = name === 'categoria' ? value : updated.categoria;
        updated._categoriaWarning = !!(ICONO_CATEGORIA_MAP[icono] && ICONO_CATEGORIA_MAP[icono] !== cat);
      }
      return updated;
    });
  }, [evaluarNombre]);

  // ── ICONOS CINTA ───────────────────────────────────────────────
  const handleIconoSelect = useCallback((emoji) => {
    setForm(prev => {
      const updated = { ...prev, icono: emoji };
      updated._categoriaWarning = !!(
        ICONO_CATEGORIA_MAP[emoji] && ICONO_CATEGORIA_MAP[emoji] !== updated.categoria
      );
      return updated;
    });
  }, []);

  const [pendienteConfirmacion, setPendienteConfirmacion] = useState(false);

  // ── SUBMIT ────────────────────────────────────────────────────
  const handleSubmit = useCallback(async (e) => {
    e?.preventDefault();

    const nombre = form.nombre.trim();
    if (!nombre || nombre.length < 3)
      return toast.error('El nombre debe tener al menos 3 caracteres.');
    if (nombre.length > 80)
      return toast.error('El nombre no puede superar los 80 caracteres.');

    if (!form.id) {
      // ── MODO CREACIÓN — validar campos financieros ─────────
      const cantidad = parseFloat(form.cantidad_comprada);
      const costo    = parseFloat(form.costo_total);
      if (isNaN(cantidad) || cantidad <= 0)
        return toast.error('La cantidad debe ser un número mayor a cero.');
      if (isNaN(costo) || costo <= 0)
        return toast.error('El costo debe ser un número mayor a cero.');
      if (cantidad > 999_999)
        return toast.error('La cantidad supera el límite permitido (999.999).');
      if (costo > 99_999_999)
        return toast.error('El costo supera el límite permitido.');

      // Primera llamada → mostrar modal de confirmación
      if (!pendienteConfirmacion) {
        setPendienteConfirmacion(true);
        return;
      }
      // Segunda llamada (confirmado desde el modal) → continuar
      setPendienteConfirmacion(false);
    }

    if (form.id && original) {
      // ── MODO EDICIÓN — solo nombre, ícono y unidad ────────
      // cantidad_comprada y costo_total NUNCA se envían en edición:
      // son caché recalculado por el trigger FIFO desde capas_compra_insumo.
      // Esta protección es la defensa real contra activación de campos por DevTools.
      // imagenActualizada excluida a propósito de esta comparación:
      // si el usuario ya subió una imagen nueva (canal aparte, ver
      // marcarImagenActualizada), NO es "sin cambios" aunque nombre/
      // icono/unidad sigan iguales — DT-IMAGEN-SIN-CAMBIOS.
      const sinCambios =
        !imagenActualizada &&
        nombre === original.nombre.trim() &&
        form.unidad_medida === original.unidad_medida &&
        form.icono === original.icono;
      if (sinCambios)
        return toast.warning('No realizaste ningún cambio en la ficha.');
    }

    setActionLoading(true);
    try {
      if (form.id) {
        // Edición: payload solo con campos seguros — nunca cantidad ni costo
        const { error } = await supabase
          .from('insumos')
          .update({ nombre, unidad_medida: form.unidad_medida, icono: form.icono })
          .eq('id', form.id);
        if (error) throw error;
        toast.success(`Insumo "${nombre}" actualizado.`);
      } else {
        // Creación: fetch() directo — bypasea bug BK-01 del SDK (lock contention
        // con auth.uid() en funciones SECURITY DEFINER). Mismo patrón que
        // handleNuevaCompra en useInsumos.js y recetasService.js.
        const claveAuth = Object.keys(localStorage).find(k => k.includes('auth-token'));
        const sesion    = claveAuth ? JSON.parse(localStorage.getItem(claveAuth)) : null;
        if (!sesion?.access_token) throw new Error('Sin sesión activa. Inicia sesión nuevamente.');

        const res = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/registrar_nuevo_insumo`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey:         import.meta.env.VITE_SUPABASE_ANON_KEY,
              Authorization:  `Bearer ${sesion.access_token}`,
            },
            body: JSON.stringify({
              p_nombre:            nombre,
              p_unidad_medida:     form.unidad_medida,
              p_icono:             form.icono,
              p_cantidad_comprada: parseFloat(form.cantidad_comprada) || 0,
              p_costo_total:       parseFloat(form.costo_total) || 0,
              p_categoria:         form.categoria,
            }),
          }
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || data.hint || 'Error al registrar el insumo.');
        toast.success(`Insumo "${nombre}" ingresado al almacén.`);
      }
      await fetchInsumos();
      setTimeout(closeForm, 700);
    } catch (err) {
      toast.error(err.message || 'Error transaccional en Supabase.');
    } finally {
      setActionLoading(false);
    }
  }, [form, original, fetchInsumos, closeForm, toast, pendienteConfirmacion, imagenActualizada]);

  return {
    form, setForm,
    original,
    isFormOpen,
    typoSugerencia,
    sugerenciasFiltradas,
    seleccionarSugerencia,
    actionLoading,
    puedeEditarFinancieros,
    pendienteConfirmacion,
    setPendienteConfirmacion,
    openCreate,
    openEdit,
    closeForm,
    handleInputChange,
    handleIconoSelect,
    handleSubmit,
    dismissTypo,
    marcarImagenActualizada,
  };
};

// ── COMPATIBILIDAD CON TESTS EXISTENTES ──────────────────────────
// useInsumoForm.test.js sigue importando estas funciones puras desde
// este archivo. Re-exportadas desde su nueva ubicación real para no
// tener que tocar el test — cero riesgo de romper cobertura existente.
export { calcularSimilitud, filtrarInsumosSimilares } from '../utils/antiTypoInsumo';
/* [END OF MODIFICATION]: useInsumoForm.js — lógica anti-typo extraída
   a antiTypoInsumo.js (funciones puras) + useDeteccionDuplicados.js
   (estado). Este archivo queda como orquestador de CRUD/submit puro.
   Re-export de compatibilidad al final para useInsumoForm.test.js. */