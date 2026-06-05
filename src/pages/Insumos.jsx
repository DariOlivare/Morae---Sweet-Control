/* [FILE]: src/pages/Insumos.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: UI-UX-PRO-MAX
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: Flujo onSubmit blindado contra Schema Cache.
 * Si form.id existe, se aíslan las columnas físicas en la mutación
 * (solo nombre, unidad_medida e icono — categoria/costos son inmutables).
 * Si es un insumo nuevo, se invoca la RPC registrar_nuevo_insumo.
 * Las mermas y borrados ejecutan un Soft-Delete lógico (activo: false).
 *
 * ✨ NOTA FRONTEND: Estética boutique premium Morae. Paleta oficial
 * (#4A1521, #C18276, #F9F6F0). Formulario accordion inline con
 * animación suave max-height. Botón FAB con ícono rotante ✕ → +.
 * Se erradican alertas fantasma purgando búfers en cierres de modales.
 * ------------------------------------------------------------
 */
import { useState, useMemo, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { supabase } from '../backend/supabaseClient';

// --- ALGORITMO NATIVO LEVENSHTEIN (CONTROL ANTI-TYPOS DE MARCA) ---
const calcularSimilitudMorae = (s1, s2) => {
  const m = s1.toLowerCase().trim();
  const n = s2.toLowerCase().trim();
  if (m === n) return 1.0;
  if (m.length === 0 || n.length === 0) return 0.0;

  const costos = [];
  for (let i = 0; i <= m.length; i++) {
    let ultimoValor = i;
    for (let j = 0; j <= n.length; j++) {
      if (i === 0) {
        costos[j] = j;
      } else if (j > 0) {
        let nuevoValor = costos[j - 1];
        if (m.charAt(i - 1) !== n.charAt(j - 1)) {
          nuevoValor = Math.min(Math.min(nuevoValor, ultimoValor), costos[j]) + 1;
        }
        costos[j - 1] = ultimoValor;
        ultimoValor = nuevoValor;
      }
    }
    if (i > 0) costos[n.length] = ultimoValor;
  }
  return 1.0 - costos[n.length] / Math.max(m.length, n.length);
};

export default function Insumos({ userRole = 'operador' }) {
  // --- ESTADOS DE DATOS DEL ALMACÉN ---
  const [insumos, setInsumos] = useState([]);
  const [historialData, setHistorialData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');

  // --- ESTADOS DE NOTIFICACIÓN DE UI ---
  const [errorNotif, setErrorNotif] = useState(null);
  const [successNotif, setSuccessNotif] = useState(null);
  const [typoSugerencia, setTypoSugerencia] = useState(null);

  // --- ESTADOS DE FORMULARIO ACCORDION ---
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isHistorialOpen, setIsHistorialOpen] = useState(false);
  const [selectedInsumoName, setSelectedInsumoName] = useState('');
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [insumoRevision, setInsumoRevision] = useState(null);
  const [form, setForm] = useState({
    id: null,
    nombre: '',
    unidad_medida: 'g',
    icono: '🍮',
    cantidad_comprada: '',
    costo_total: '',
    categoria: 'Repostería'
  });

  // Búfer inmutable para Dirty Check — evita UPDATE vacíos a PostGREST
  const [original, setOriginal] = useState(null);

  // --- REFERENCIAS DE CONTROL DE DOM ---
  const cintaCategoriasRef = useRef(null);

  // --- CATEGORÍAS ESTÁNDAR ---
  const categorias = ['Todos', 'Repostería', 'Lácteos', 'Frutas', 'Empaques', 'Decoración', 'Otros'];

  // --- CINTA DE ÍCONOS DISPONIBLES ---
  const iconosCinta = [
    { emoji: '🍮', label: 'Postre' },
    { emoji: '🥛', label: 'Lácteo' },
    { emoji: '🍓', label: 'Fruta' },
    { emoji: '🥚', label: 'Huevo' },
    { emoji: '🍫', label: 'Chocolate' },
    { emoji: '📦', label: 'Empaque' },
    { emoji: '🍋', label: 'Cítrico' },
    { emoji: '🧈', label: 'Grasa' },
    { emoji: '🌾', label: 'Harina' },
    { emoji: '🍯', label: 'Miel' },
    { emoji: '🧂', label: 'Sal' },
    { emoji: '🫙', label: 'Conserva' },
    { emoji: '🍵', label: 'Infusión' },
    { emoji: '🫐', label: 'Mora' },
    { emoji: '🥥', label: 'Coco' },
    { emoji: '🍌', label: 'Banano' },
    { emoji: '🥜', label: 'Nuez' },
    { emoji: '🍰', label: 'Torta' },
  ];
  // --- MAPA DE SUGERENCIA ICONO → CATEGORÍA ---
  const iconoCategoriaMap = {
    '🍮': 'Repostería',
    '🥛': 'Lácteos',
    '🍓': 'Frutas',
    '🥚': 'Repostería',
    '🍫': 'Repostería',
    '📦': 'Empaques',
    '🍋': 'Frutas',
    '🧈': 'Lácteos',
    '🌾': 'Repostería',
    '🍯': 'Repostería',
    '🧂': 'Otros',
    '🫙': 'Empaques',
    '🍵': 'Otros',
    '🫐': 'Frutas',
    '🥥': 'Frutas',
    '🍌': 'Frutas',
    '🥜': 'Otros',
    '🍰': 'Repostería',
  };

  const cintaIconosRef = useRef(null);
  const scrollCintaIconos = (dir) => {
    if (cintaIconosRef.current) {
      cintaIconosRef.current.scrollBy({ left: dir === 'left' ? -120 : 120, behavior: 'smooth' });
    }
  };

  // --- CAPTURA ASÍNCRONA DE INSUMOS ---
	const fetchInsumos = async () => {
	  setLoading(true);
	  try {
		const { data, error } = await supabase
		  .rpc('obtener_insumos_con_actividad');

		if (error) throw error;
		setInsumos(data || []);
	  } catch (err) {
		setErrorNotif(`Error al cargar almacén: ${err.message}`);
	  } finally {
		setLoading(false);
	  }
	};

  useEffect(() => {
    // Wrapper async interno para satisfacer el linter (react-hooks/set-state-in-effect)
    const cargarAlmacen = async () => {
      await fetchInsumos();
    };
    cargarAlmacen();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // --- CONSULTA AUDITADA DEL HISTORIAL DE MOVIMIENTOS ---
  const fetchHistorialInsumo = async (insumoId, nombreInsumo) => {
    // Purga preventiva de estados visuales antes de montar el modal
    setHistorialData([]);
    setErrorNotif(null);
    setSuccessNotif(null);
    setSelectedInsumoName(nombreInsumo);
    setIsHistorialOpen(true);

    try {
      const { data, error } = await supabase
		.from('insumos_historial')
		.select('id, insumo_id, nombre_insumo, accion_realizada, cantidad_historica, costo_historico, created_at')
		.eq('insumo_id', insumoId)
		.order('id', { ascending: false });

      if (error) throw error;
      setHistorialData(data || []);
    } catch (err) {
      // Error confinado al modal — no se propaga al estado global de la página
      setHistorialData([{ _error: err.message }]);
    }
  };

  // --- EVALUADOR DINÁMICO EN TIEMPO REAL ANTI-TYPOS ---
  const evaluarSimilitudNombre = (targetName) => {
    if (!targetName.trim()) {
      setTypoSugerencia(null);
      return;
    }
    // Excluir el insumo que se está editando para no sugerirse a sí mismo
    const candidatos = insumos.filter(ins => ins.id !== form.id);
    for (const insumo of candidatos) {
      const score = calcularSimilitudMorae(targetName, insumo.nombre);
      if (score >= 0.72 && score < 1.0) {
        setTypoSugerencia({ nombre: insumo.nombre, score: Math.round(score * 100) });
        return;
      }
    }
    setTypoSugerencia(null);
  };

  // --- APERTURA MODO CREACIÓN ---
  const openCreateModal = () => {
    setErrorNotif(null);
    setSuccessNotif(null);
    setTypoSugerencia(null);
    setForm({
	  id: null,
	  nombre: '',
	  unidad_medida: 'g',
	  icono: '🍮',
	  cantidad_comprada: '',
	  costo_total: '',
	  categoria: 'Repostería',
	  _categoriaWarning: false
	});
    setOriginal(null);
    setIsFormOpen(true);
    setTimeout(() => {
      document.getElementById('form-insumo-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  // --- APERTURA MODO EDICIÓN ---
  const openEditModal = (insumo) => {
    setErrorNotif(null);
    setSuccessNotif(null);
    setTypoSugerencia(null);
	const dataForm = {
	  id: insumo.id,
	  nombre: insumo.nombre,
	  unidad_medida: insumo.unidad_medida,
	  icono: insumo.icono || '🍮',
	  cantidad_comprada: insumo.cantidad_comprada.toString(),
	  costo_total: insumo.costo_total.toString(),
	  categoria: insumo.categoria || 'Repostería',
	  _categoriaWarning: false
	};
    setForm(dataForm);
    setOriginal(dataForm);
    setIsFormOpen(true);
    setTimeout(() => {
      document.getElementById('form-insumo-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  // --- CIERRE DEL MODAL HISTORIAL ---
  const handleCloseHistorialModal = () => {
    setHistorialData([]);
    setErrorNotif(null);
    setSuccessNotif(null);
    setIsHistorialOpen(false);
  };

  // --- CIERRE DEL FORMULARIO ACCORDION ---
  const handleCloseFormModal = () => {
    setErrorNotif(null);
    setSuccessNotif(null);
    setTypoSugerencia(null);
    setIsFormOpen(false);
  };

// --- MANEJADOR DE ENTRADAS DEL FORMULARIO ---
const handleInputChange = (e) => {
  const { name, value } = e.target;

  setForm(prev => {
    const updated = { ...prev, [name]: value };

    // Evaluación anti-typos en nombre
    if (name === 'nombre') {
      evaluarSimilitudNombre(value);
    }

    // Advertencia de inconsistencia ícono ↔ categoría
    if (name === 'categoria' || name === 'icono') {
      const iconoActual = name === 'icono' ? value : updated.icono;
      const categoriaActual = name === 'categoria' ? value : updated.categoria;
      const categoriaEsperada = iconoCategoriaMap[iconoActual];

      updated._categoriaWarning = !!(categoriaEsperada && categoriaEsperada !== categoriaActual);
    }

    return updated;
  });
};

  // --- DESPACHO TRANSACCIONAL (SUBMIT FORMULARIO) ---
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setErrorNotif(null);
    setSuccessNotif(null);

    // --- VALIDACIONES DE INTEGRIDAD DE DATOS ---
    if (!form.nombre.trim()) {
      setErrorNotif('El nombre del insumo no puede estar vacío.');
      return;
    }
    if (form.nombre.trim().length < 3) {
      setErrorNotif('El nombre debe tener al menos 3 caracteres.');
      return;
    }
    if (form.nombre.trim().length > 80) {
      setErrorNotif('El nombre no puede superar los 80 caracteres.');
      return;
    }
    if (!form.id) {
      const cantidad = parseFloat(form.cantidad_comprada);
      const costo = parseFloat(form.costo_total);
      if (isNaN(cantidad) || cantidad <= 0) {
        setErrorNotif('La cantidad debe ser un número mayor a cero.');
        return;
      }
      if (isNaN(costo) || costo <= 0) {
        setErrorNotif('El costo debe ser un número mayor a cero.');
        return;
      }
      if (cantidad > 999999) {
        setErrorNotif('La cantidad ingresada supera el límite permitido (999.999).');
        return;
      }
      if (costo > 99999999) {
        setErrorNotif('El costo ingresado supera el límite permitido.');
        return;
      }
    }

    // Dirty Check: solo compara los campos realmente mutables en edición
    if (form.id && original) {
      const sinCambios =
        form.nombre.trim() === original.nombre.trim() &&
        form.unidad_medida === original.unidad_medida &&
        form.icono === original.icono;

      if (sinCambios) {
        setErrorNotif('No has realizado ninguna modificación en la ficha de este insumo.');
        return;
      }
    }

    setActionLoading(true);

    try {
      if (form.id) {
        // [EDICIÓN SEGURA] Solo muta metadatos permitidos — categoria/costos son inmutables
        const { error } = await supabase
          .from('insumos')
          .update({
            nombre: form.nombre.trim(),
            unidad_medida: form.unidad_medida,
            icono: form.icono
          })
          .eq('id', form.id);

        if (error) throw error;
        setSuccessNotif(`Insumo "${form.nombre}" actualizado con éxito.`);
      } else {
        // [REGISTRO NUEVO VÍA RPC] Motor consolidar_insumo via registrar_nuevo_insumo
		const { error } = await supabase.rpc('registrar_nuevo_insumo', {
		  p_nombre: form.nombre.trim(),
		  p_unidad_medida: form.unidad_medida,
		  p_icono: form.icono,
		  p_cantidad_comprada: parseFloat(form.cantidad_comprada) || 0,
		  p_costo_total: parseFloat(form.costo_total) || 0,
		  p_categoria: form.categoria
		});

        if (error) throw error;
        setSuccessNotif(`Insumo "${form.nombre}" ingresado al almacén boutique.`);
      }

      await fetchInsumos();
      // BUG FIX: era setIsModalOpen — ahora usa el estado correcto setIsFormOpen
      setTimeout(() => setIsFormOpen(false), 800);
    } catch (err) {
      setErrorNotif(err.message || 'Error transaccional en Supabase.');
    } finally {
      setActionLoading(false);
    }
  };

  // --- SOFT-DELETE (BAJA LÓGICA DE INSUMO) ---
  const handleSoftDelete = async (id, nombre) => {
    if (!window.confirm(`¿Seguro que deseas dar de baja el insumo "${nombre}"? No se destruirán relaciones históricas.`)) {
      return;
    }
    setActionLoading(true);
    setErrorNotif(null);
    setSuccessNotif(null);
    try {
      const { error } = await supabase
        .from('insumos')
        .update({ activo: false })
        .eq('id', id);

      if (error) throw error;
      setSuccessNotif(`Insumo "${nombre}" removido del almacén físico.`);
      await fetchInsumos();
    } catch (err) {
      setErrorNotif(`Imposible eliminar: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

	// --- REVISIÓN DE INSUMO INACTIVO (ACKNOWLEDGE DE ALERTA) ---
	const handleMarcarRevision = async (accion) => {
	  if (!insumoRevision) return;

	  if (accion === 'editar') {
		setIsRevisionModalOpen(false);
		setInsumoRevision(null);
		openEditModal(insumoRevision);
		return;
	  }

	  // accion === 'ok' → registra REVISION en historial y cierra
	  setActionLoading(true);
	  try {
		const { error } = await supabase
		  .rpc('marcar_revision_insumo', { p_insumo_id: insumoRevision.id });

		if (error) throw error;
		setSuccessNotif(`Revisión de "${insumoRevision.nombre}" registrada.`);
		await fetchInsumos();
	  } catch (err) {
		setErrorNotif(`Error al registrar revisión: ${err.message}`);
	  } finally {
		setActionLoading(false);
		setIsRevisionModalOpen(false);
		setInsumoRevision(null);
	  }
	};

  // --- SCROLL DE CINTA DE CATEGORÍAS ---
  const scrollCinta = (direction) => {
    if (cintaCategoriasRef.current) {
      const scrollAmount = direction === 'left' ? -240 : 240;
      cintaCategoriasRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // --- FILTRADO MEMOIZADO EN MEMORIA ---
  const filteredInsumos = useMemo(() => {
    return insumos.filter(insumo => {
      const matchesSearch = insumo.nombre.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoriaSeleccionada === 'Todos' || insumo.categoria === categoriaSeleccionada;
      return matchesSearch && matchesCategory;
    });
  }, [insumos, searchTerm, categoriaSeleccionada]);

  // KPIs calculados en caliente
  const totalInsumosRegistrados = insumos.length;
  const valorFinancieroTotal = insumos.reduce((acc, curr) => acc + (parseFloat(curr.costo_total) || 0), 0);

// --- CÁLCULO DE ALERTAS POR INACTIVIDAD (>30 días sin REGISTRO) ---
  const DIAS_ALERTA = 30;
  const ahora = Date.now();

  const tieneAlerta = (insumo) => {
    if (!insumo.ultimo_registro) return true;
    const diasTranscurridos = (ahora - new Date(insumo.ultimo_registro).getTime()) / (1000 * 60 * 60 * 24);
    return diasTranscurridos > DIAS_ALERTA;
  };

const totalAlertas = insumos.filter(tieneAlerta).length;

return (
  <div className="min-h-screen bg-[#F9F6F0] p-4 md:p-6 text-[#4A1521]">

      {/* ── HEADER ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
		<div>
		  <div className="flex items-center gap-3">
			<h1 className="text-3xl font-serif font-bold tracking-tight text-[#4A1521]">
			  Almacén de Insumos
			</h1>
			{/* Badge de alertas — solo visible con 1-4 insumos pendientes */}
			{totalAlertas > 0 && totalAlertas <= 4 && (
			  <div className="relative group/badge">
				<button
				  type="button"
				  className="w-6 h-6 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm hover:bg-amber-600 transition-colors"
				>
				  {totalAlertas}
				</button>
				{/* Mini panel al hacer hover */}
				<div className="absolute left-0 top-8 z-20 w-56 bg-white border border-amber-200 rounded-xl shadow-lg p-3 hidden group-hover/badge:block">
				  <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-2">
					⚠️ Insumos sin compra reciente
				  </p>
				  {insumos.filter(tieneAlerta).map(i => (
					<p key={i.id} className="text-xs text-[#4A1521] font-medium py-0.5 flex items-center gap-1.5">
					  <span>{i.icono}</span>{i.nombre}
					</p>
				  ))}
				</div>
			  </div>
			)}
		  </div>
		  <p className="text-sm text-[#C18276] font-medium">Control milimétrico de costos e ingredientes Morae</p>
		</div>

        {/* BOTÓN FAB — comportamiento:
            · Reposo cerrado : solo muestra ✕
            · Hover cerrado  : ✕ gira → + y el texto "Registrar Insumo" se despliega
            · Estado abierto : muestra + (rotado) + "Cerrar Formulario" siempre visible
            · Hover abierto  : + gira → ✕ dando feedback de "cerrar"
        */}
        <button
          type="button"
          onClick={isFormOpen ? handleCloseFormModal : openCreateModal}
          onMouseEnter={e => {
            const icon = e.currentTarget.querySelector('.fab-icon');
            const text = e.currentTarget.querySelector('.fab-text');
            if (!isFormOpen) {
              icon.style.transform = 'rotate(45deg)';
              text.style.maxWidth = '160px';
              text.style.opacity = '1';
              text.style.marginLeft = '10px';
            } else {
              icon.style.transform = 'rotate(0deg)';
            }
          }}
          onMouseLeave={e => {
            const icon = e.currentTarget.querySelector('.fab-icon');
            const text = e.currentTarget.querySelector('.fab-text');
            if (!isFormOpen) {
              icon.style.transform = 'rotate(0deg)';
              text.style.maxWidth = '0px';
              text.style.opacity = '0';
              text.style.marginLeft = '0px';
            } else {
              icon.style.transform = 'rotate(45deg)';
            }
          }}
          className="px-4 py-2.5 bg-[#4A1521] text-[#F9F6F0] rounded-xl font-medium shadow-sm hover:bg-[#5c1f2e] transition-colors duration-300 flex items-center overflow-hidden"
        >
          {/* Ícono: en estado cerrado = ✕ (0°), hover = + (45°) | abierto = + (45°), hover = ✕ (0°) */}
          <span
            className="fab-icon inline-block text-base leading-none flex-shrink-0"
            style={{
              transform: isFormOpen ? 'rotate(45deg)' : 'rotate(0deg)',
              transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            ✕
          </span>
          {/* Texto: oculto en reposo, se revela en hover (cerrado) o siempre visible (abierto) */}
          <span
            className="fab-text whitespace-nowrap text-sm font-medium overflow-hidden"
            style={{
              maxWidth: isFormOpen ? '160px' : '0px',
              opacity: isFormOpen ? 1 : 0,
              marginLeft: isFormOpen ? '10px' : '0px',
              transition: 'max-width 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 250ms ease, margin-left 300ms ease',
            }}
          >
            {isFormOpen ? 'Cerrar Formulario' : 'Registrar Insumo'}
          </span>
        </button>
      </div>

      {/* ── KPI CARDS ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-[#C18276]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C18276]">Ingredientes Activos</p>
            <h3 className="text-2xl font-bold font-serif text-[#4A1521] mt-1">{totalInsumosRegistrados}</h3>
          </div>
          <div className="text-2xl p-3 bg-[#F9F6F0] rounded-xl">📦</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#C18276]/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C18276]">Inversión en Bodega</p>
            <h3 className="text-2xl font-bold font-serif text-[#4A1521] mt-1">
              ${valorFinancieroTotal.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="text-2xl p-3 bg-[#F9F6F0] rounded-xl">💰</div>
        </div>
      </div>

      {/* ── FORMULARIO ACCORDION INLINE — REGISTRO / EDICIÓN ── */}
      {/* Anchor para el scroll suave al abrir desde "Editar" en fichas */}
      <div id="form-insumo-anchor" className="mb-6">
        <div
          className="overflow-hidden transition-all duration-500 ease-out"
          style={{
            maxHeight: isFormOpen ? '900px' : '0px',
            opacity: isFormOpen ? 1 : 0,
          }}
        >
          <div className="bg-white rounded-2xl border border-[#C18276]/20 shadow-sm">

            {/* Cabecera del formulario */}
            <div className="px-6 pt-5 pb-4 border-b border-[#C18276]/10 bg-[#F9F6F0]/40 flex justify-between items-center rounded-t-2xl">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#4A1521]">
                  {form.id ? 'Modificar Ficha de Insumo' : 'Ingresar Nuevo Insumo'}
                </h3>
                <p className="text-[11px] text-[#C18276] mt-0.5 font-medium">
                  {form.id
                    ? 'Solo nombre, ícono y unidad son editables en esta ficha.'
                    : 'Completa los datos del nuevo ingrediente para el almacén boutique.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseFormModal}
                className="text-xl font-bold text-[#C18276] hover:text-[#4A1521] transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#C18276]/10"
              >
                &times;
              </button>
            </div>

            {/* Cuerpo del formulario — layout 2 columnas: campos | preview */}
            <form onSubmit={handleFormSubmit} className="p-6">
              <div className="flex flex-col lg:flex-row gap-6">

                {/* COLUMNA IZQUIERDA — campos del formulario */}
                <div className="flex-1 space-y-4">

              {/* Notificadores internos */}
              {errorNotif && (
                <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-800 text-[11px] font-medium rounded-lg">
                  ⚠️ {errorNotif}
                </div>
              )}
              {successNotif && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-800 text-[11px] font-medium rounded-lg">
                  ✨ {successNotif}
                </div>
              )}

			{typoSugerencia && (
			  <div className="p-3 bg-[#4A1521]/5 border border-[#C18276]/30 rounded-xl text-xs flex justify-between items-center">
				<div>
				  <p className="text-[#4A1521] font-semibold">
					¿Te referías a <span className="underline font-bold">{typoSugerencia.nombre}</span>?{' '}
					<span className="text-[#C18276] font-normal">({typoSugerencia.score}% similitud)</span>
				  </p>
				  <p className="text-[10px] text-[#C18276]/70 mt-0.5">
					Verifica que no estés registrando un duplicado.
				  </p>
				</div>
				<button
				  type="button"
				  onClick={() => setTypoSugerencia(null)}
				  className="text-[#C18276] hover:text-[#4A1521] ml-3 text-base font-bold flex-shrink-0"
				>
				  ×
				</button>
			  </div>
			)}

              {/* Banner anti-typos */}
              {form._categoriaWarning && (
			  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs flex justify-between items-center">
				<div>
				  <p className="text-amber-700 font-semibold">
					{form.icono} suele clasificarse en{' '}
					<span className="font-bold text-amber-800">
					  {iconoCategoriaMap[form.icono]}
					</span>
					, no en{' '}
					<span className="font-bold text-amber-800">{form.categoria}</span>.
				  </p>
				  <p className="text-[10px] text-amber-600/70 mt-0.5">
					Puedes continuar si es intencional.
				  </p>
				</div>
				<button
				  type="button"
				  onClick={() => setForm(prev => ({
					...prev,
					categoria: iconoCategoriaMap[prev.icono],
					_categoriaWarning: false
				  }))}
				  className="px-2 py-1 bg-amber-600 text-white text-[10px] rounded font-medium hover:bg-amber-700 flex-shrink-0 ml-3"
				>
				  Corregir
				</button>
			  </div>
			)}

              {/* Ícono + Nombre */}
              <div className="space-y-3">
                {/* CINTA DE ÍCONOS */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-2">
                    Ícono — <span className="font-normal normal-case">seleccionado: {form.icono}</span>
                  </label>
                  <div className="relative flex items-center gap-1">
                    {/* Flecha izquierda */}
                    <button
                      type="button"
                      onClick={() => scrollCintaIconos('left')}
                      className="flex-shrink-0 w-7 h-9 flex items-center justify-center bg-white border border-[#C18276]/20 rounded-lg text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-xs shadow-sm"
                    >
                      ‹
                    </button>
                    {/* Cinta deslizable */}
                    <div
                      ref={cintaIconosRef}
                      className="flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth"
                      style={{ scrollbarWidth: 'none', width: '500px' }}
                    >
                      {iconosCinta.map(({ emoji, label }) => (
                        <button
                          key={emoji}
                          type="button"
                          title={label}
                          onClick={() => setForm(prev => ({
                            ...prev,
                            icono: emoji,
                            // Sugerencia inteligente: pre-selecciona categoría pero no bloquea
                            categoria: iconoCategoriaMap[emoji] || prev.categoria,
                          }))}
                          className={`flex-shrink-0 w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all duration-200 border-2 ${
                            form.icono === emoji
                              ? 'bg-[#4A1521] border-[#4A1521] shadow-md scale-110'
                              : 'bg-[#F9F6F0] border-transparent hover:border-[#C18276]/40 hover:bg-white'
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                    {/* Flecha derecha */}
                    <button
                      type="button"
                      onClick={() => scrollCintaIconos('right')}
                      className="flex-shrink-0 w-7 h-9 flex items-center justify-center bg-white border border-[#C18276]/20 rounded-lg text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-xs shadow-sm"
                    >
                      ›
                    </button>
                  </div>
                </div>

                {/* Nombre del insumo */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Nombre del Insumo</label>
                  <input
                    type="text"
                    name="nombre"
                    required
                    maxLength={80}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck="false"
                    value={form.nombre}
                    onChange={handleInputChange}
                    placeholder="Ej. Leche Condensada Premium"
                    className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl px-3 py-2 text-sm text-[#4A1521] focus:outline-none focus:border-[#4A1521]"
                  />
                </div>
              </div>

              {/* Categoría + Unidad */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Categoría</label>
                  <select
                    name="categoria"
                    value={form.categoria}
                    onChange={handleInputChange}
                    className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl p-2 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521]"
                  >
                    {categorias.filter(c => c !== 'Todos').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Unidad de Medida</label>
                  <select
                    name="unidad_medida"
                    value={form.unidad_medida}
                    onChange={handleInputChange}
                    className="w-full bg-[#F9F6F0] border border-[#C18276]/20 rounded-xl p-2 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521]"
                  >
                    <option value="g">Gramos (g)</option>
                    <option value="ml">Mililitros (ml)</option>
                    <option value="un">Unidades (un)</option>
                  </select>
                </div>
              </div>

              {/* Cantidad + Costo — bloqueados en modo edición */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-[#F9F6F0]/50 rounded-xl border border-[#C18276]/10">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">
                    Cantidad Comprada {form.unidad_medida ? `(${form.unidad_medida})` : ''}
                  </label>
                  <input
                    type="number"
                    name="cantidad_comprada"
                    step="any"
                    min="0.001"
                    max="999999"
                    required
                    disabled={!!form.id}
                    value={form.cantidad_comprada}
                    onChange={handleInputChange}
                    onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                    placeholder="Ej. 1000"
                    className="w-full bg-white border border-[#C18276]/20 rounded-lg px-3 py-1.5 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521] disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-1">Costo Total ($)</label>
                  <input
                    type="number"
                    name="costo_total"
                    step="any"
                    min="1"
                    max="99999999"
                    required
                    disabled={!!form.id}
                    value={form.costo_total}
                    onChange={handleInputChange}
                    onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                    placeholder="Ej. 15000"
                    className="w-full bg-white border border-[#C18276]/20 rounded-lg px-3 py-1.5 text-xs text-[#4A1521] focus:outline-none focus:border-[#4A1521] disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Acciones */}
                  <div className="flex justify-end gap-2 pt-3 border-t border-[#C18276]/10">
                    <button
                      type="button"
                      onClick={handleCloseFormModal}
                      className="px-4 py-2 text-xs font-medium bg-[#F9F6F0] text-[#4A1521] rounded-xl hover:bg-[#C18276]/10 transition-all"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-4 py-2 text-xs font-medium bg-[#4A1521] text-white rounded-xl hover:bg-[#5c1f2e] transition-all shadow-sm disabled:opacity-60"
                    >
                      {actionLoading ? 'Procesando...' : 'Guardar Ficha'}
                    </button>
                  </div>
                </div>
                {/* FIN COLUMNA IZQUIERDA */}

                {/* COLUMNA DERECHA — vista previa */}
                <div className="lg:w-64 flex-shrink-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#C18276] mb-3">
                    Vista Previa
                  </p>
                  <div className="bg-[#F9F6F0] rounded-2xl border border-[#C18276]/20 p-4 shadow-sm flex flex-col justify-between min-h-[200px]">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-2xl p-2 bg-white rounded-xl shadow-sm">
                          {form.icono || '🍮'}
                        </span>
                        <div>
                          <h4 className="font-serif font-bold text-sm text-[#4A1521] leading-tight">
                            {form.nombre.trim() || <span className="text-[#C18276]/50 font-normal italic">Nombre del insumo</span>}
                          </h4>
                          <span className="inline-block px-2 py-0.5 bg-[#C18276]/10 text-[#C18276] rounded text-[10px] font-semibold mt-0.5">
                            {form.categoria || 'Categoría'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 bg-white/70 p-2.5 rounded-xl border border-[#C18276]/10">
                        <div>
                          <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]">Disponible</p>
                          <p className="text-[11px] font-bold text-[#4A1521] mt-0.5">
                            {form.cantidad_comprada
                              ? `${parseFloat(form.cantidad_comprada).toLocaleString('es-CO')} ${form.unidad_medida}`
                              : <span className="text-[#C18276]/40 font-normal">—</span>}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]">Inversión</p>
                          <p className="text-[11px] font-bold text-[#4A1521] mt-0.5">
                            {form.costo_total
                              ? `$${parseFloat(form.costo_total).toLocaleString('es-CO')}`
                              : <span className="text-[#C18276]/40 font-normal">—</span>}
                          </p>
                        </div>
                        <div className="col-span-2 pt-1.5 border-t border-[#C18276]/10 mt-0.5">
                          <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]">Costo Unitario</p>
                          <p className="text-[11px] font-semibold text-[#4A1521] mt-0.5">
                            {form.cantidad_comprada && form.costo_total && parseFloat(form.cantidad_comprada) > 0
                              ? `$${(parseFloat(form.costo_total) / parseFloat(form.cantidad_comprada)).toLocaleString('es-CO', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} / ${form.unidad_medida}`
                              : <span className="text-[#C18276]/40 font-normal">—</span>}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#C18276]/10">
                      {(() => {
                        const camposLlenos = [
                          form.nombre.trim().length >= 3,
                          form.cantidad_comprada && parseFloat(form.cantidad_comprada) > 0,
                          form.costo_total && parseFloat(form.costo_total) > 0,
                        ].filter(Boolean).length;
                        const porcentaje = Math.round((camposLlenos / 3) * 100);
                        return (
                          <>
                            <div className="flex justify-between items-center mb-1">
                              <p className="text-[9px] uppercase font-bold tracking-wider text-[#C18276]">Completitud</p>
                              <p className="text-[9px] font-bold text-[#4A1521]">{porcentaje}%</p>
                            </div>
                            <div className="w-full h-1 bg-[#C18276]/15 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${porcentaje}%`,
                                  backgroundColor: porcentaje === 100 ? '#4A1521' : '#C18276',
                                }}
                              />
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
                {/* FIN COLUMNA DERECHA */}

              </div>
            </form>
          </div>
        </div>
      </div>

		{/* ── FILTROS Y BÚSQUEDA ── */}
		<div className="bg-white rounded-2xl border border-[#C18276]/10 px-4 py-3 shadow-sm mb-6 flex items-center gap-3">

		  {/* Barra de búsqueda — ancho fijo para convivir con los filtros */}
		  <div className="relative flex-shrink-0 w-52">
			{/* Ícono lupa en paleta Morae */}
			<span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
			  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C18276" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
				<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
			  </svg>
			</span>
			<input
			  type="text"
			  placeholder="Buscar insumo..."
			  value={searchTerm}
			  onChange={(e) => setSearchTerm(e.target.value)}
			  className="w-full pl-8 pr-7 py-2 bg-[#F9F6F0]/60 border border-[#C18276]/20 rounded-xl text-xs text-[#4A1521] placeholder-[#C18276]/50 focus:outline-none focus:border-[#4A1521] transition-all"
			/>
			{/* Botón clear — solo visible cuando hay texto */}
			{searchTerm && (
			  <button
				type="button"
				onClick={() => setSearchTerm('')}
				className="absolute inset-y-0 right-2 flex items-center text-[#C18276] hover:text-[#4A1521] transition-colors"
				title="Limpiar búsqueda"
			  >
				<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
				  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
				</svg>
			  </button>
			)}
		  </div>

		  {/* Divisor vertical */}
		  <div className="h-6 w-px bg-[#C18276]/20 flex-shrink-0" />

		  {/* Flecha izquierda */}
		  <button
			type="button"
			onClick={() => scrollCinta('left')}
			className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg border border-[#C18276]/20 text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-sm font-light"
		  >
			‹
		  </button>

		  {/* Cinta de categorías */}
		  <div
			ref={cintaCategoriasRef}
			className="flex gap-2 overflow-x-auto no-scrollbar scroll-smooth flex-1"
			style={{ scrollbarWidth: 'none' }}
		  >
			{categorias.map((cat) => (
			  <button
				key={cat}
				type="button"
				onClick={() => setCategoriaSeleccionada(cat)}
				className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200 border flex-shrink-0 ${
				  categoriaSeleccionada === cat
					? 'bg-[#4A1521] border-[#4A1521] text-[#F9F6F0] shadow-sm'
					: 'bg-white border-[#C18276]/20 text-[#4A1521] hover:bg-[#F9F6F0]'
				}`}
			  >
				{cat}
			  </button>
			))}
		  </div>

		  {/* Flecha derecha */}
		  <button
			type="button"
			onClick={() => scrollCinta('right')}
			className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg border border-[#C18276]/20 text-[#C18276] hover:text-[#4A1521] hover:bg-[#F9F6F0] transition-all text-sm font-light"
		  >
			›
		  </button>

		</div>

      {/* ── NOTIFICACIONES GLOBALES (solo visibles fuera del formulario y del modal) ── */}
      {successNotif && !isFormOpen && !isHistorialOpen && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium flex justify-between items-center animate-fade-in">
          <span>✨ {successNotif}</span>
          <button type="button" onClick={() => setSuccessNotif(null)} className="font-bold hover:text-emerald-900">×</button>
        </div>
      )}
      {errorNotif && !isFormOpen && !isHistorialOpen && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium flex justify-between items-center animate-fade-in">
          <span>⚠️ {errorNotif}</span>
          <button type="button" onClick={() => setErrorNotif(null)} className="font-bold hover:text-rose-900">×</button>
        </div>
      )}

		{/* ── BANNER DE ALERTAS MASIVAS (5+ insumos pendientes) ── */}
		{totalAlertas >= 5 && (
		  <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-4">
			<div className="flex items-center gap-3">
			  <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
				<span className="text-lg">⚠️</span>
			  </div>
			  <div>
				<p className="text-sm font-bold text-amber-800">
				  {totalAlertas} insumos llevan más de {DIAS_ALERTA} días sin registrar una compra
				</p>
				<p className="text-[11px] text-amber-600/80 mt-0.5">
				  Revisa las fichas marcadas con ⚠️ y confirma su estado actual.
				</p>
			  </div>
			</div>
			<button
			  type="button"
			  onClick={() => setCategoriaSeleccionada('Todos')}
			  className="flex-shrink-0 px-3 py-1.5 bg-amber-600 text-white text-xs font-medium rounded-lg hover:bg-amber-700 transition-colors"
			>
			  Ver todas
			</button>
		  </div>
		)}

      {/* ── GRID DE FICHAS DE INSUMOS ── */}
      {loading ? (
        <div className="text-center py-12 text-sm text-[#C18276] font-medium animate-pulse">
          Desplegando bóveda de insumos...
        </div>
      ) : filteredInsumos.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-[#C18276]/30 text-sm text-[#C18276]">
          No se encontraron insumos registrados en esta categoría.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
		{filteredInsumos.map((insumo) => {
		  const costoPorUnidad = insumo.cantidad_comprada > 0
			? (insumo.costo_total / insumo.cantidad_comprada)
			: 0;
		  const alerta = tieneAlerta(insumo);
		  return (
			<div
			  key={insumo.id}
			  className={`group relative bg-white rounded-2xl border p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-default
				${alerta
				  ? 'border-amber-200 hover:bg-amber-50/30 hover:border-amber-300'
				  : 'border-[#C18276]/15 hover:bg-[#FDF9F5] hover:border-[#C18276]/30'
				}`}
			>
			  {/* Badge de alerta en esquina superior derecha */}
			  {alerta && (
				<div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center shadow-sm z-10"
				  title="Sin compra registrada en más de 30 días">
				  <span className="text-[9px] leading-none">⚠</span>
				</div>
			  )}
			  {/* ── CABECERA: ícono + nombre + categoría ── */}
			  <div>
				<div className="flex items-start gap-3 mb-4">
				  <span className="text-2xl p-2.5 bg-[#F9F6F0] group-hover:bg-white rounded-xl shadow-sm group-hover:scale-110 transition-all duration-300 flex-shrink-0">
					{insumo.icono || '🍮'}
				  </span>
				  <div className="min-w-0 flex-1">
					<h4 className="font-serif font-bold text-base text-[#4A1521] tracking-tight leading-tight truncate">
					  {insumo.nombre}
					</h4>
					<span className="inline-block px-2 py-0.5 bg-[#C18276]/10 text-[#C18276] rounded-md text-[10px] font-semibold mt-1 tracking-wide">
					  {insumo.categoria || 'Repostería'}
					</span>
				  </div>
				</div>

				{/* ── DATOS FINANCIEROS ── */}
				<div className="grid grid-cols-2 gap-2 bg-[#F9F6F0]/50 group-hover:bg-[#F9F6F0]/80 p-3 rounded-xl border border-[#C18276]/5 transition-colors duration-300">
				  <div>
					<p className="text-[9px] uppercase font-bold tracking-widest text-[#C18276]/70">Disponible</p>
					<p className="text-xs font-bold text-[#4A1521] mt-0.5">
					  {insumo.cantidad_comprada} {insumo.unidad_medida}
					</p>
				  </div>
				  <div>
					<p className="text-[9px] uppercase font-bold tracking-widest text-[#C18276]/70">Inversión</p>
					<p className="text-xs font-bold text-[#4A1521] mt-0.5">
					  ${insumo.costo_total.toLocaleString('es-CO', { maximumFractionDigits: 2 })}
					</p>
				  </div>
				  <div className="col-span-2 pt-2 border-t border-[#C18276]/10 mt-1">
					<p className="text-[9px] uppercase font-bold tracking-widest text-[#C18276]/70">Costo Unitario</p>
					<p className="text-xs font-semibold text-[#4A1521] mt-0.5">
					  ${costoPorUnidad.toLocaleString('es-CO', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} / {insumo.unidad_medida}
					</p>
				  </div>
				</div>
			  </div>

			  {/* ── ACCIONES — ocultas en reposo, visibles en hover ──
				  En móvil (sin hover) siempre visibles via opacity-100 sm:opacity-0 */}
				<div className="flex justify-between items-center mt-4 pt-3 border-t border-[#C18276]/10
								opacity-100 sm:opacity-0 sm:group-hover:opacity-100
								translate-y-1 sm:group-hover:translate-y-0
								transition-all duration-200">
				  <button
					type="button"
					onClick={() => fetchHistorialInsumo(insumo.id, insumo.nombre)}
					className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold text-[#C18276] hover:text-[#4A1521] hover:bg-[#C18276]/8 rounded-lg transition-all"
					title="Ver historial de movimientos"
				  >
					<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
					  <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
					</svg>
					Historial
				  </button>
				  <div className="flex items-center gap-1.5">
					{/* Botón 🔄 si hay alerta — reemplaza Editar */}
					{alerta ? (
					  <button
						type="button"
						onClick={() => { setInsumoRevision(insumo); setIsRevisionModalOpen(true); }}
						className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-all text-amber-700"
						title="Revisar estado del insumo"
					  >
						<span className="text-sm leading-none">🔄</span>
						Revisar
					  </button>
					) : (
					  <button
						type="button"
						onClick={() => openEditModal(insumo)}
						className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold bg-[#F9F6F0] hover:bg-[#C18276]/10 rounded-lg transition-all text-[#4A1521]"
					  >
						<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
						  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
						</svg>
						Editar
					  </button>
					)}
					{userRole === 'admin' && (
					  <button
						type="button"
						disabled={actionLoading}
						onClick={() => handleSoftDelete(insumo.id, insumo.nombre)}
						className="p-1.5 rounded-lg text-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all"
						title="Dar de baja insumo"
					  >
						<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
						  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
						</svg>
					  </button>
					)}
				  </div>
				</div>

			</div>
		  );
		})}
        </div>
      )}

      {/* ── MODAL HISTORIAL: LOG DE MOVIMIENTOS INMUTABLES ── */}
      {isHistorialOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A1521]/40 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-2xl border border-[#C18276]/20 w-full max-w-lg shadow-xl overflow-hidden animate-scale-up">
            
            {/* Cabecera */}
            <div className="p-5 border-b border-[#C18276]/10 bg-[#F9F6F0]/40 flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-base text-[#4A1521]">Historial de Trazabilidad</h3>
                <p className="text-[11px] text-[#C18276] mt-0.5">
                  Auditoría inmutable para: <span className="font-bold underline">{selectedInsumoName}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseHistorialModal}
                className="text-xl font-bold text-[#C18276] hover:text-[#4A1521] transition-colors"
                title="Cerrar y limpiar búfer"
              >
                &times;
              </button>
            </div>

            {/* Cuerpo del historial */}
            <div className="p-5 max-h-96 overflow-y-auto space-y-3 no-scrollbar">
              {historialData.length === 0 ? (
                <p className="text-center py-6 text-xs text-[#C18276] font-medium italic">
                  No se registran mutaciones ni mermas en esta ficha contable.
                </p>
              ) : (
                historialData.map((log, index) => {
                  if (log._error) {
                    return (
                      <div key="error-log" className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-medium">
                        ⚠️ No se pudo extraer la traza de auditoría: {log._error}
                      </div>
                    );
                  }

                  let badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
                  if (log.accion_realizada === 'REGISTRO') badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  if (log.accion_realizada === 'SOFT-DELETE') badgeColor = 'bg-rose-50 text-rose-700 border-rose-200';

                  const esUltimo = index === historialData.length - 1;
                  const nombreCambio = log.nombre_insumo && log.nombre_insumo !== selectedInsumoName;

                  return (
                    <div key={log.id ?? index} className="flex gap-3">
                      {/* Conector de línea de tiempo */}
                      <div className="flex flex-col items-center flex-shrink-0 pt-1">
                        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ring-2 ring-offset-1 ${
                          log.accion_realizada === 'REGISTRO'
                            ? 'bg-emerald-400 ring-emerald-200'
                            : log.accion_realizada === 'SOFT-DELETE'
                            ? 'bg-rose-400 ring-rose-200'
                            : 'bg-[#C18276] ring-[#C18276]/30'
                        }`} />
                        {!esUltimo && (
                          <div className="w-px flex-1 min-h-[24px] bg-[#C18276]/15 mt-1" />
                        )}
                      </div>

                      {/* Nodo de contenido */}
                      <div className="flex-1 pb-4">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${badgeColor}`}>
                            {log.accion_realizada}
                          </span>
                          <span className="text-[10px] text-[#C18276] font-medium">
                            {new Date(log.created_at).toLocaleString('es-CO')}
                          </span>
                        </div>

                        {nombreCambio && (
                          <p className="text-[10px] text-amber-600 font-semibold mb-1.5 flex items-center gap-1">
                            <span>✏️</span>
                            <span>
                              Nombre en este momento:{' '}
                              <span className="underline">{log.nombre_insumo}</span>
                            </span>
                          </p>
                        )}

                        <div className="grid grid-cols-2 gap-2 bg-[#F9F6F0]/60 p-2 rounded-lg border border-[#C18276]/10 text-[10px] text-[#C18276]">
                          <p>Cantidad:{' '}
                            <span className="font-bold text-[#4A1521]">
                              {log.cantidad_historica != null ? log.cantidad_historica : '—'}
                            </span>
                          </p>
                          <p>Costo:{' '}
                            <span className="font-bold text-[#4A1521]">
                              {log.costo_historico != null
                                ? `$${parseFloat(log.costo_historico).toLocaleString('es-CO')}`
                                : '—'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer del modal */}
            <div className="p-4 border-t border-[#C18276]/10 bg-[#F9F6F0]/20 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  handleCloseHistorialModal();
                  setErrorNotif(null);
                }}
                className="px-4 py-1.5 bg-[#4A1521] text-[#F9F6F0] rounded-xl text-xs font-medium hover:bg-[#5c1f2e] transition-all"
              >
                Cerrar Vista
              </button>
            </div>

          </div>
        </div>
      )}

		{/* ── MODAL DE REVISIÓN DE INSUMO INACTIVO ── */}
		{isRevisionModalOpen && insumoRevision && (
		  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A1521]/40 backdrop-blur-md">
			<div className="bg-white rounded-2xl border border-amber-200 w-full max-w-sm shadow-xl overflow-hidden">

			  {/* Cabecera */}
			  <div className="p-5 bg-amber-50/60 border-b border-amber-100 flex items-start gap-3">
				<span className="text-2xl p-2 bg-white rounded-xl shadow-sm flex-shrink-0">
				  {insumoRevision.icono}
				</span>
				<div>
				  <h3 className="font-serif font-bold text-base text-[#4A1521]">
					{insumoRevision.nombre}
				  </h3>
				  <p className="text-[11px] text-amber-700 font-medium mt-0.5">
					⚠️ Sin compra registrada en más de {DIAS_ALERTA} días
				  </p>
				</div>
			  </div>

			  {/* Cuerpo */}
			  <div className="p-5 space-y-3">
				<p className="text-xs text-[#4A1521]/70 leading-relaxed">
				  ¿Cuál es el estado actual de este insumo?
				</p>
				<button
				  type="button"
				  disabled={actionLoading}
				  onClick={() => handleMarcarRevision('ok')}
				  className="w-full flex items-start gap-3 p-3.5 bg-[#F9F6F0] hover:bg-[#C18276]/8 border border-[#C18276]/15 hover:border-[#C18276]/30 rounded-xl transition-all text-left"
				>
				  <span className="text-lg mt-0.5">✅</span>
				  <div>
					<p className="text-xs font-bold text-[#4A1521]">Todo en orden</p>
					<p className="text-[10px] text-[#C18276] mt-0.5">
					  El insumo existe y está disponible. Registra la revisión y quita la alerta.
					</p>
				  </div>
				</button>
				<button
				  type="button"
				  disabled={actionLoading}
				  onClick={() => handleMarcarRevision('editar')}
				  className="w-full flex items-start gap-3 p-3.5 bg-[#F9F6F0] hover:bg-[#4A1521]/5 border border-[#C18276]/15 hover:border-[#4A1521]/20 rounded-xl transition-all text-left"
				>
				  <span className="text-lg mt-0.5">📦</span>
				  <div>
					<p className="text-xs font-bold text-[#4A1521]">Necesito actualizar stock</p>
					<p className="text-[10px] text-[#C18276] mt-0.5">
					  Abre el formulario de edición para registrar una nueva compra.
					</p>
				  </div>
				</button>
			  </div>

			  {/* Pie */}
			  <div className="px-5 pb-5">
				<button
				  type="button"
				  onClick={() => { setIsRevisionModalOpen(false); setInsumoRevision(null); }}
				  className="w-full py-2 text-xs text-[#C18276] hover:text-[#4A1521] font-medium transition-colors"
				>
				  Cancelar
				</button>
			  </div>

			</div>
		  </div>
		)}

    </div>
  );
};

Insumos.propTypes = {
  userRole: PropTypes.string
};

/* [END OF MODIFICATION]: Archivo auditado y consolidado — accordion inline,
   FAB rotante, dirty check alineado, bugs de estado resueltos, campos
   de costo/cantidad bloqueados en modo edición, unidad dinámica en costo unitario */