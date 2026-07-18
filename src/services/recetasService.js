/* [FILE]: src/services/recetasService.js
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: BugFix BK-01 — helper rpc() migrado a localStorage
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: Capa de abstracción de red para M04 Recetario
 * Maestro. Las 4 RPCs transaccionales usan fetch directo en lugar
 * de supabase.rpc() para evitar el bug de encolamiento de promesas
 * con autoRefreshToken activo en el SDK de Supabase.
 * Las lecturas (SELECT, vistas) siguen usando el cliente normal.
 * BK-01 CERRADO: helper rpc() migrado de sessionStorage → localStorage
 * para coincidir con supabaseClient.js (auth.storage = localStorage).
 * ------------------------------------------------------------
 */

import { supabase } from '../backend/supabaseClient';

// ── HELPER RPC — fetch directo que bypasea el bug del SDK ────────
// Lee el token desde localStorage — alineado con supabaseClient.js
// que usa storage: window.localStorage desde la auditoría de auth.
const rpc = async (nombreFuncion, params = {}) => {
  const claveAuth = Object.keys(localStorage).find(k => k.includes('auth-token'));
  const sesion = claveAuth ? JSON.parse(localStorage.getItem(claveAuth)) : null;
  if (!sesion?.access_token) throw new Error('Sin sesión activa. Inicia sesión nuevamente.');

  const res = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/${nombreFuncion}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${sesion.access_token}`
      },
      body: JSON.stringify(params)
    }
  );

  const body = await res.json();
  if (!res.ok) throw new Error(body.message || body.hint || `Error en RPC ${nombreFuncion}`);
  return body;
};

// ── LECTURA ──────────────────────────────────────────────────────

export const fetchRecetas = async () => {
  const { data, error } = await supabase
    .from('v_recetas_completas')
    .select('*')
    .eq('activo', true)
    .eq('es_borrador', false)
    .order('updated_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
};

export const fetchInsumosParaReceta = async () => {
  const { data, error } = await supabase
    .rpc('obtener_insumos_con_actividad');

  if (error) throw new Error(error.message);
  return (data || []).filter(i => i.categoria !== 'Empaques');
};

export const fetchIngredientesReceta = async (recetaId) => {
  // Paso 1: filas de receta_ingredientes — sin embed, solo insumo_id
  const { data: filas, error: errorFilas } = await supabase
    .from('receta_ingredientes')
    .select('id, cantidad_requerida, insumo_id')
    .eq('receta_id', recetaId);

  if (errorFilas) throw new Error(errorFilas.message);
  if (!filas || filas.length === 0) return [];

  // Paso 2: insumos correspondientes, en un solo query con IN
  const insumoIds = filas.map(f => f.insumo_id);
  const { data: insumosData, error: errorInsumos } = await supabase
    .from('insumos')
    .select('id, nombre, icono, unidad_medida, cantidad_comprada, costo_total')
    .in('id', insumoIds);

  if (errorInsumos) throw new Error(errorInsumos.message);

  const insumosPorId = new Map((insumosData || []).map(i => [i.id, i]));

  // Paso 3: reconstruir la forma anidada original — fila.insumos.X —
  // para que useSimulador.js y useRecetaWizard.js (DT-13) sigan
  // funcionando sin ningún cambio en su código consumidor.
  return filas.map(f => ({
    id:                 f.id,
    cantidad_requerida: f.cantidad_requerida,
    insumos:            insumosPorId.get(f.insumo_id) || null,
  }));
};

// ── ESCRITURA VÍA FETCH DIRECTO (bypasea bug SDK) ────────────────

export const registrarReceta = async (formData, esBorrador = false) => {
  const ingredientesPayload = formData.ingredientes.map(ing => ({
    insumo_id: ing.insumo_id,
    cantidad_requerida: parseFloat(ing.cantidad_requerida),
  }));

  return await rpc('registrar_receta', {
    p_nombre:            formData.nombre.trim(),
    p_icono:             formData.icono,
    p_color_acento:      formData.colorAcento,
    p_tipo_presentacion: formData.tipoPresentacion,
    p_categoria:         formData.categoria,
    p_cantidad_base:     parseFloat(formData.cantidadBase),
    p_preparacion:       formData.preparacion || null,
    p_ingredientes:      ingredientesPayload,
    p_es_borrador:       esBorrador,
  });
};

export const actualizarMetadatosReceta = async (recetaId, cambios) => {
  return await rpc('actualizar_metadatos_receta', {
    p_receta_id:         recetaId,
    p_nombre:            cambios.nombre?.trim()   || null,
    p_icono:             cambios.icono            || null,
    p_color_acento:      cambios.colorAcento      || null,
    p_tipo_presentacion: cambios.tipoPresentacion || null,
    p_categoria:         cambios.categoria        || null,
    p_preparacion:       cambios.preparacion      || null,
    p_imagen_url:        cambios.imagenUrl        || null,
  });
};

export const simularEscalaReceta = async (recetaId, cantidadObjetivo) => {
  return await rpc('simular_escala_receta', {
    p_receta_id:         recetaId,
    p_cantidad_objetivo: parseFloat(cantidadObjetivo),
  });
};

export const convertirVarianteReceta = async (recetaOrigenId, nuevoNombre, nuevosIngredientes) => {
  const payload = nuevosIngredientes.map(ing => ({
    insumo_id: ing.insumo_id,
    cantidad_requerida: parseFloat(ing.cantidad_requerida),
  }));

  return await rpc('convertir_variante_receta', {
    p_receta_origen_id:    recetaOrigenId,
    p_nuevo_nombre:        nuevoNombre.trim(),
    p_nuevos_ingredientes: payload,
  });
};

export const eliminarRecetaLogica = async (recetaId) => {
  const { error } = await supabase
    .from('recetas')
    .update({ activo: false })
    .eq('id', recetaId);

  if (error) throw new Error(error.message);
};

export const subirImagenReceta = async (recetaId, file) => {
  // Validación client-side
  const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
  const MAX_BYTES        = 2 * 1024 * 1024; // 2MB

  if (!TIPOS_PERMITIDOS.includes(file.type))
    throw new Error('Formato no válido. Usa JPG, PNG o WebP.');
  if (file.size > MAX_BYTES)
    throw new Error('La imagen no puede superar 2MB.');

  const ext      = file.name.split('.').pop().toLowerCase();
  const ruta     = `${recetaId}/portada.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('receta-imagenes')
    .upload(ruta, file, { upsert: true, contentType: file.type });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage
    .from('receta-imagenes')
    .getPublicUrl(ruta);

    // Cache-buster: mismo criterio que subirImagenInsumo — misma ruta
    // física, URL distinta en cada subida, evita servir la imagen
    // anterior desde caché del navegador.
    return `${data.publicUrl}?v=${Date.now()}`;
  };

export const subirImagenInsumo = async (insumoId, file) => {
  const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
  const MAX_BYTES        = 2 * 1024 * 1024;

  if (!TIPOS_PERMITIDOS.includes(file.type))
    throw new Error('Formato no válido. Usa JPG, PNG o WebP.');
  if (file.size > MAX_BYTES)
    throw new Error('La imagen no puede superar 2MB.');

  const ext  = file.name.split('.').pop().toLowerCase();
  const ruta = `${insumoId}/portada.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('insumo-imagenes')
    .upload(ruta, file, { upsert: true, contentType: file.type });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage
    .from('insumo-imagenes')
    .getPublicUrl(ruta);

  // Cache-buster: misma ruta física, URL distinta en cada subida —
  // evita que el navegador sirva la imagen anterior desde caché.
  return `${data.publicUrl}?v=${Date.now()}`;
};
/* [END OF MODIFICATION]: BK-01 CERRADO — helper rpc() migrado de
   sessionStorage → localStorage. Alineado con supabaseClient.js.
   Sin cambios en lógica de negocio ni contratos de parámetros. */