/* [FILE]: src/pages/InsumosPanel.jsx
   [ROLE]: Panel de Control de Almacén (Luxury Responsive Architecture)
   [MODIFIED]: Implementación UI Glassmorphism y Neuro-Diseño por [/FRONTEND]
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND (Review): Se descartan las tablas HTML corporativas aburridas; 
 * implementamos un grid de Tarjetas Tipo Cristal Cinético. Todos los inputs y botones 
 * adoptan rounded-[18px] o rounded-full para obedecer la morfología de curvas suaves de Amorae.
 * ------------------------------------------------------------
 */
import React, { useState } from 'react';

const INITIAL_MOCK_INSUMOS = [
  { id: 'c3f191b4-102a-4c28-98f5-93df38dc9c71', nombre: 'Chocolate Bitter Cobertura 70%', unidad_medida: 'g', stock_actual: 8500, costo_total: 2040.00, costo_por_unidad: 0.2400, display_label: 'Chocolate Bitter (8500g)', registrado_por_nombre: 'Chef Amorae' },
  { id: 'e1088bc2-a16f-40f4-85ff-f2d129bb88fc', nombre: 'Vainas de Vainilla Maduradas', unidad_medida: 'unidades', stock_actual: 45, costo_total: 900.00, costo_por_unidad: 20.0000, display_label: 'Vainas Vainilla (45und)', registrado_por_nombre: 'Chef Amorae' },
  { id: '8f0a049d-3382-411a-ba23-936d8ccbfa7a', nombre: 'Crema Batida de Alta Densidad', unidad_medida: 'ml', stock_actual: 5000, costo_total: 475.00, costo_por_unidad: 0.0950, display_label: 'Crema Batida (5000ml)', registrado_por_nombre: 'Admin Aux' }
];

export default function InsumosPanel() {
  const [insumos, setInsumos] = useState(INITIAL_MOCK_INSUMOS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [successNotification, setSuccessNotification] = useState('');

  const [form, setForm] = useState({
    nombre: '',
    unidad_medida: 'g',
    cantidad_comprada: '',
    costo_total: ''
  });

  // KPI Computations con Estilo Financiero
  const metrics = {
    total: insumos.length,
    capital: insumos.reduce((s, i) => s + i.costo_total, 0),
    criticos: insumos.filter(i => i.stock_actual <= 1000 && i.unidad_medida !== 'unidades').length
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (validationError) setValidationError('');
  };

  const handleCreateInsumo = (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return setValidationError('El nombre de la joya/materia es obligatorio.');
    const cantidad = parseFloat(form.cantidad_comprada);
    const costo = parseFloat(form.costo_total);

    if (isNaN(cantidad) || cantidad <= 0) return setValidationError('La cantidad debe ser mayor a cero.');
    if (isNaN(costo) || costo < 0) return setValidationError('El costo no puede ser un valor negativo.');

    setIsSubmitting(true);

    // Latencia orgánica para percibir el feedback háptico-visual de inserción
    setTimeout(() => {
      const nuevo = {
        id: crypto.randomUUID(),
        nombre: form.nombre.trim(),
        unidad_medida: form.unidad_medida,
        stock_actual: cantidad,
        costo_total: costo,
        costo_por_unidad: parseFloat((costo / cantidad).toFixed(4)),
        registrado_por_nombre: 'Chef Master'
      };

      setInsumos([nuevo, ...insumos]);
      setIsSubmitting(false);
      setSuccessNotification('Materia inyectada de manera inmutable en el Ledger.');
      setForm({ nombre: '', unidad_medida: 'g', cantidad_comprada: '', costo_total: '' });
      setTimeout(() => setSuccessNotification(''), 3000);
    }, 600);
  };

  return (
    <div className="space-y-10 animate-fadeIn">
      
      {/* SECCIÓN ENCABEZADO TITULAR CON TIPOGRAFÍA SERIF */}
      <div className="flex justify-between items-start border-b border-[#FEFAE0]/5 pb-6">
        <div>
          <h2 className="font-serif text-3xl font-bold tracking-wide bg-gradient-to-r from-[#FEFAE0] to-[#D4A373] bg-clip-text text-transparent">
            Gestión de Materias Primas
          </h2>
          <p className="text-xs font-mono tracking-wide text-[#FEFAE0]/50 mt-1 uppercase">
            Catálogo y auditoría automatizada de costos por hardware relacional
          </p>
        </div>
      </div>

      {/* METRICAS DE CRISTAL REFLECTIVO TIPO GLASSMORPHISM */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Catálogo de Insumos', val: metrics.total, desc: 'Ingredientes activos', icon: '💎' },
          { title: 'Valor del Almacén', val: `$${metrics.capital.toLocaleString('es-CO', { minimumFractionDigits: 2 })}`, desc: 'Capital de manufactura', icon: '👑', color: 'text-[#D4A373]' },
          { title: 'Alertas críticas', val: metrics.criticos, desc: 'Reabastecimiento urgente', icon: '🚨', color: metrics.criticos > 0 ? 'text-[#BC6C25] animate-pulse' : 'text-[#FEFAE0]' }
        ].map((kpi, idx) => (
          <div 
            key={idx} 
            className="bg-[#1B1B1B]/40 border border-[#FEFAE0]/5 p-6 rounded-[28px] relative overflow-hidden group hover:border-[#D4A373]/20 hover:scale-[1.02] transition-all duration-300"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 text-4xl group-hover:opacity-20 transition-opacity">
              {kpi.icon}
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#FEFAE0]/40 block">{kpi.title}</span>
            <div className={`text-3xl font-serif font-bold mt-3 ${kpi.color || 'text-[#FEFAE0]'}`}>{kpi.val}</div>
            <span className="text-[11px] font-mono text-[#D4A373]/60 mt-1 block">{kpi.desc}</span>
          </div>
        ))}
      </div>

      {/* COMPOSICIÓN DINÁMICA DEL MÓDULO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* INTERFAZ DEL FORMULARIO CON CURVAS CONTINUAS REGLA rounded-[18px] */}
        <div className="lg:col-span-5">
          <div className="bg-[#1A1A1A]/80 border border-[#FEFAE0]/5 rounded-[32px] p-6 shadow-2xl relative">
            <div className="mb-6">
              <h3 className="font-serif text-lg font-bold text-[#D4A373]">Ingreso de Lote</h3>
              <p className="text-[11px] font-mono text-[#FEFAE0]/40 mt-0.5">La tasa unitaria se calcula de forma automática.</p>
            </div>

            {validationError && (
              <div className="bg-red-950/40 border border-red-500/30 text-red-300 text-[11px] font-mono p-3 rounded-[14px] mb-4">
                ⚠ {validationError}
              </div>
            )}

            {successNotification && (
              <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono p-3 rounded-[14px] mb-4">
                ✓ {successNotification}
              </div>
            )}

            <form onSubmit={handleCreateInsumo} className="space-y-5">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-[#FEFAE0]/50 mb-2">Nombre de la Materia Prima</label>
                <input 
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleInputChange}
                  placeholder="Ej. Chocolate Blanco Callebaut"
                  className="w-full bg-[#1B1B1B] text-[#FEFAE0] border border-[#FEFAE0]/10 rounded-[16px] px-4 py-3 text-xs focus:outline-none focus:border-[#D4A373] focus:ring-1 focus:ring-[#D4A373] transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-[#FEFAE0]/50 mb-2">Unidad Métrica</label>
                  <select
                    name="unidad_medida"
                    value={form.unidad_medida}
                    onChange={handleInputChange}
                    className="w-full bg-[#1B1B1B] text-[#FEFAE0] border border-[#FEFAE0]/10 rounded-[16px] px-4 py-3 text-xs focus:outline-none focus:border-[#D4A373] transition-all"
                  >
                    <option value="g">Gramos (g)</option>
                    <option value="ml">Mililitros (ml)</option>
                    <option value="unidades">Unidades (und)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-[#FEFAE0]/50 mb-2">Cantidad Neta</label>
                  <input 
                    type="number"
                    name="cantidad_comprada"
                    value={form.cantidad_comprada}
                    onChange={handleInputChange}
                    placeholder="Ej. 1000"
                    step="any"
                    className="w-full bg-[#1B1B1B] text-[#FEFAE0] border border-[#FEFAE0]/10 rounded-[16px] px-4 py-3 text-xs focus:outline-none focus:border-[#D4A373] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-[#FEFAE0]/50 mb-2">Inversión Financiera ($)</label>
                <input 
                  type="number"
                  name="costo_total"
                  value={form.costo_total}
                  onChange={handleInputChange}
                  placeholder="Ej. 65000"
                  step="any"
                  className="w-full bg-[#1B1B1B] text-[#FEFAE0] border border-[#FEFAE0]/10 rounded-[16px] px-4 py-3 text-xs focus:outline-none focus:border-[#D4A373] transition-all"
                />
              </div>

              {parseFloat(form.cantidad_comprada) > 0 && parseFloat(form.costo_total) >= 0 && (
                <div className="bg-[#BC6C25]/10 border border-[#BC6C25]/20 p-4 rounded-[18px] flex justify-between items-center">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4A373]">Precio x {form.unidad_medida}:</span>
                  <span className="text-xs font-mono font-bold text-[#FEFAE0]">
                    ${(parseFloat(form.costo_total) / parseFloat(form.cantidad_comprada)).toFixed(4)}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-[#D4A373] to-[#BC6C25] text-[#1B1B1B] hover:from-[#FEFAE0] hover:to-[#D4A373] py-3.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all duration-300 disabled:opacity-40 shadow-lg"
              >
                {isSubmitting ? 'Inyectando en Ledger...' : 'Sincronizar Ingrediente'}
              </button>
            </form>
          </div>
        </div>

        {/* CONTENEDOR DE TARJETAS FLUIDAS EN REEPLAZO DE LA TABLA TRADICIONAL ESTÁTICA */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#FEFAE0]/40">Inventario en Bóveda (v_insumos_completos)</span>
            <span className="text-[10px] font-mono text-[#D4A373] bg-[#D4A373]/10 px-2.5 py-0.5 rounded-full">{insumos.length} Lotes</span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {insumos.map((insumo) => (
              <div 
                key={insumo.id} 
                className="bg-[#1A1A1A]/50 border border-[#FEFAE0]/5 rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#1A1A1A]/80 hover:border-[#D4A373]/20 transition-all duration-300 group"
              >
                <div className="space-y-1">
                  <h4 className="font-serif text-base font-semibold text-[#FEFAE0] group-hover:text-[#D4A373] transition-colors">
                    {insumo.nombre}
                  </h4>
                  <p className="text-[10px] font-mono text-[#FEFAE0]/30 uppercase tracking-wider">
                    Auditor: {insumo.registrado_por_nombre}
                  </p>
                </div>

                <div className="flex items-center space-x-6 text-right">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-mono uppercase text-[#FEFAE0]/40 block">Existencia</span>
                    <span className={`font-mono font-bold text-xs ${insumo.stock_actual <= 1000 && insumo.unidad_medida !== 'unidades' ? 'text-[#BC6C25]' : 'text-[#FEFAE0]'}`}>
                      {insumo.stock_actual.toLocaleString()} {insumo.unidad_medida}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[9px] font-mono uppercase text-[#FEFAE0]/40 block">Costo Muestreo</span>
                    <span className="font-mono text-xs text-[#D4A373]/80">${insumo.costo_por_unidad.toFixed(4)}</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[9px] font-mono uppercase text-[#FEFAE0]/40 block">Valor Ledger</span>
                    <span className="font-mono font-bold text-xs text-[#FEFAE0]">${insumo.costo_total.toLocaleString('es-CO')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: Grid de tarjetas cinéticas transparentes que eliminan la rigidez corporativa */