/* [FILE]: src/features/almacen/hooks/useInsumoForm.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module almacen/hooks/useInsumoForm
 * @description Gestiona el estado del formulario accordion de insumos.
 * Incluye: dirty check, validaciones, evaluación anti-typos,
 * guardado (INSERT vía RPC / UPDATE directo) y apertura/cierre.
 *
 * @param {{ insumos: Array, fetchInsumos: Function }} deps
 * @returns {{ form, original, isFormOpen, typoSugerencia, ... }}
 */
import { useState, useCallback } from 'react';
import { supabase } from '@/backend/supabaseClient';
import { useToast } from '@/shared/components/Toast';
import {
  FORM_INICIAL,
  ICONO_CATEGORIA_MAP,
  SIMILITUD_TYPO_THRESHOLD,
} from '../constants';

// Algoritmo Levenshtein para detección de duplicados tipográficos
// Exportado (antes privada) para permitir test unitario aislado —
// sin cambio de comportamiento, solo de visibilidad del módulo.
export const calcularSimilitud = (s1, s2) => {
  const m = s1.toLowerCase().trim();
  const n = s2.toLowerCase().trim();
  if (m === n) return 1.0;
  if (!m.length || !n.length) return 0.0;
  const costos = [];
  for (let i = 0; i <= m.length; i++) {
    let ultimoValor = i;
    for (let j = 0; j <= n.length; j++) {
      if (i === 0) { costos[j] = j; }
      else if (j > 0) {
        let nuevoValor = costos[j - 1];
        if (m[i - 1] !== n[j - 1])
          nuevoValor = Math.min(nuevoValor, ultimoValor, costos[j]) + 1;
        costos[j - 1] = ultimoValor;
        ultimoValor = nuevoValor;
      }
    }
    if (i > 0) costos[n.length] = ultimoValor;
  }
  return 1.0 - costos[n.length] / Math.max(m.length, n.length);
};

export const useInsumoForm = ({ insumos, fetchInsumos }) => {
  const [form, setForm]               = useState(FORM_INICIAL);
  const [original, setOriginal]       = useState(null);
  const [isFormOpen, setIsFormOpen]   = useState(false);
  const [typoSugerencia, setTypo]     = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();

  // ── EVALUADOR ANTI-TYPOS ──────────────────────────────────────
  const evaluarSimilitud = useCallback((targetName, currentId) => {
    if (!targetName.trim()) { setTypo(null); return; }
    const candidatos = insumos.filter(i => i.id !== currentId);
    for (const ins of candidatos) {
      const score = calcularSimilitud(targetName, ins.nombre);
      if (score >= SIMILITUD_TYPO_THRESHOLD && score < 1.0) {
        setTypo({ nombre: ins.nombre, score: Math.round(score * 100) });
        return;
      }
    }
    setTypo(null);
  }, [insumos]);

  // ── APERTURA MODO CREACIÓN ────────────────────────────────────
  const openCreate = useCallback(() => {
    setForm({ ...FORM_INICIAL });
    setOriginal(null);
    setTypo(null);
    setIsFormOpen(true);
  }, []);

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
      _categoriaWarning: false,
    };
    setForm(data);
    setOriginal(data);
    setTypo(null);
    setIsFormOpen(true);
  }, []);

  // ── CIERRE DEL FORMULARIO ─────────────────────────────────────
  const closeForm = useCallback(() => {
    setIsFormOpen(false);
    setTypo(null);
  }, []);

  // ── HANDLER DE INPUTS ─────────────────────────────────────────
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'nombre') evaluarSimilitud(value, prev.id);
      if (name === 'categoria' || name === 'icono') {
        const icono = name === 'icono' ? value : updated.icono;
        const cat   = name === 'categoria' ? value : updated.categoria;
        updated._categoriaWarning = !!(ICONO_CATEGORIA_MAP[icono] && ICONO_CATEGORIA_MAP[icono] !== cat);
      }
      return updated;
    });
  }, [evaluarSimilitud]);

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

  // ── SUBMIT ────────────────────────────────────────────────────
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    // Validaciones
    const nombre = form.nombre.trim();
    if (!nombre || nombre.length < 3)
      return toast.error('El nombre debe tener al menos 3 caracteres.');
    if (nombre.length > 80)
      return toast.error('El nombre no puede superar los 80 caracteres.');

    if (!form.id) {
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
    }

    // Dirty check en modo edición
    if (form.id && original) {
      const sinCambios =
        nombre === original.nombre.trim() &&
        form.unidad_medida === original.unidad_medida &&
        form.icono === original.icono;
      if (sinCambios)
        return toast.warning('No realizaste ningún cambio en la ficha.');
    }

    setActionLoading(true);
    try {
      if (form.id) {
        const { error } = await supabase
          .from('insumos')
          .update({ nombre, unidad_medida: form.unidad_medida, icono: form.icono })
          .eq('id', form.id);
        if (error) throw error;
        toast.success(`Insumo "${nombre}" actualizado.`);
      } else {
        const { error } = await supabase.rpc('registrar_nuevo_insumo', {
          p_nombre:            nombre,
          p_unidad_medida:     form.unidad_medida,
          p_icono:             form.icono,
          p_cantidad_comprada: parseFloat(form.cantidad_comprada) || 0,
          p_costo_total:       parseFloat(form.costo_total) || 0,
          p_categoria:         form.categoria,
        });
        if (error) throw error;
        toast.success(`Insumo "${nombre}" ingresado al almacén.`);
      }
      await fetchInsumos();
      setTimeout(closeForm, 700);
    } catch (err) {
      toast.error(err.message || 'Error transaccional en Supabase.');
    } finally {
      setActionLoading(false);
    }
  }, [form, original, fetchInsumos, closeForm, toast]);

  return {
    form, setForm,
    original,
    isFormOpen,
    typoSugerencia,
    actionLoading,
    openCreate,
    openEdit,
    closeForm,
    handleInputChange,
    handleIconoSelect,
    handleSubmit,
    dismissTypo: () => setTypo(null),
  };
};
/* [END OF MODIFICATION]: Hook de formulario accordion — validaciones + submit */