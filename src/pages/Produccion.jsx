/* [FILE]: src/pages/Produccion.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-PAGINACION-PRODUCCION: wiring de las 2 vistas paginadas + preview
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: onLoteActualizado (pasado a useAccionesLote) ya no
 * apunta a actualizarLoteLocal (eliminado) — ahora dispara
 * lotes.cargarDatos() completo tras cualquier venta/resolución, porque
 * un lote puede cambiar de vista (activos→historial) y un patch local
 * ya no puede reflejar eso correctamente con datos paginados.
 * ------------------------------------------------------------
 */
import { useState, useEffect } from 'react';
import { Calculator, Package, History } from 'lucide-react';
import { useCalculadora }  from '@/features/produccion/hooks/useCalculadora';
import { useLotes }        from '@/features/produccion/hooks/useLotes';
import { useAccionesLote } from '@/features/produccion/hooks/useAccionesLote';

import MetricasHeader      from '@/features/produccion/components/Produccion/MetricasHeader';
import TabCalculadora      from '@/features/produccion/components/Produccion/TabCalculadora';
import TabProduccionActiva from '@/features/produccion/components/Produccion/TabProduccionActiva';
import TabHistorial        from '@/features/produccion/components/Produccion/TabHistorial';
import ModalSimulacion     from '@/features/produccion/components/Calculadora/ModalSimulacion';
import ModalConfirmarLote  from '@/features/produccion/components/Calculadora/ModalConfirmarLote';

const fechaEyebrow = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }).toUpperCase();

const TABS = [
  { id: 'calculadora', label: 'Calculadora',        icon: Calculator },
  { id: 'activa',      label: 'Producción activa',  icon: Package },
  { id: 'historial',   label: 'Historial de lotes',  icon: History },
];

export default function Produccion({ userRole = 'visor' }) {
  const [tabActiva,        setTabActiva]        = useState('calculadora');
  const [modalSimOpen,     setModalSimOpen]     = useState(false);
  const [modalConfirmOpen, setModalConfirmOpen] = useState(false);

  const calculadora = useCalculadora();
  const lotes       = useLotes();
  const acciones    = useAccionesLote({ onLoteActualizado: lotes.cargarDatos });

  useEffect(() => {
    if (tabActiva === 'calculadora') calculadora.cargarRecetas();
    lotes.cargarDatos();
  }, [tabActiva]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRegistroExitoso = async (notas) => {
    setModalConfirmOpen(false);
    const resultado = await calculadora.ejecutarRegistroLote(notas);
    if (resultado) {
      setTabActiva('activa');
    }
  };

  return (
    <div className="min-h-screen">

      <header className="morae-enter px-6 pt-8 pb-6 sm:px-10 lg:px-14">
        <p className="eyebrow-morae mb-1">Producción · {fechaEyebrow}</p>
        <h1 className="font-playfair text-3xl leading-tight sm:text-4xl" style={{ color: 'var(--morae-espresso)' }}>
          Producción y Lotes
        </h1>
        <p className="mt-1.5 text-sm" style={{ color: 'var(--morae-text-muted)', maxWidth: 460 }}>
          Calcula costos a escala, levanta lotes con trazabilidad y registra cada unidad vendida sin perder el margen de vista.
        </p>
      </header>

      <section className="morae-enter morae-enter-delay-1 px-6 sm:px-10 lg:px-14 mb-8">
        <MetricasHeader metricas={lotes.metricas} cargando={lotes.cargando} />
      </section>

      <section className="morae-enter morae-enter-delay-2 px-6 sm:px-10 lg:px-14 mb-8">
        <div className="flex gap-7" style={{ borderBottom: '1px solid var(--morae-border)' }}>
          {TABS.map(tab => {
            const activa = tabActiva === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id} type="button"
                onClick={() => setTabActiva(tab.id)}
                className="relative flex items-center gap-1.5 pb-4 text-xs font-medium uppercase tracking-wider transition-colors"
                style={{ color: activa ? 'var(--morae-espresso)' : 'var(--morae-text-muted)' }}
              >
                <Icon size={13} strokeWidth={1.8} />
                {tab.label}
                <span
                  className="absolute left-0 right-0 transition-transform duration-300"
                  style={{ bottom: -1, height: 1, backgroundColor: 'var(--morae-espresso)', transform: activa ? 'scaleX(1)' : 'scaleX(0)', transformOrigin: 'left' }}
                />
              </button>
            );
          })}
        </div>
      </section>

      {tabActiva === 'calculadora' && (
        <TabCalculadora
          calculadora={calculadora}
          lotesActivos={lotes.preview}
          cargandoLotes={lotes.cargandoPreview}
          onVerHistorialCompleto={() => setTabActiva('historial')}
          onAbrirSimulacion={() => setModalSimOpen(true)}
          onAbrirConfirmacion={() => setModalConfirmOpen(true)}
        />
      )}

      {tabActiva === 'activa' && (
        <TabProduccionActiva
          lotesActivos={lotes.activos}
          cargando={lotes.cargandoActivos}
          userRole={userRole}
          loadingPorLote={acciones.loadingPorLote}
          onVerIngredientes={lotes.cargarIngredientesLote}
          onRegistrarVenta={acciones.handleRegistrarVenta}
          onResolverVencido={acciones.handleResolverVencido}
          pagina={lotes.paginaActivos}
          total={lotes.totalActivos}
          onCambiarPagina={lotes.setPaginaActivos}
        />
      )}

      {tabActiva === 'historial' && (
        <TabHistorial
          lotesHistorial={lotes.historial}
          cargando={lotes.cargandoHistorial}
          pagina={lotes.paginaHistorial}
          total={lotes.totalHistorial}
          onCambiarPagina={lotes.setPaginaHistorial}
        />
      )}

      <ModalSimulacion
        isOpen={modalSimOpen}
        onClose={() => setModalSimOpen(false)}
        costoInfo={calculadora.costoInfo}
        unidades={calculadora.form.unidades}
        precioUnitario={calculadora.precioUnitario}
        margen={calculadora.form.margenPorcentaje}
        modo={calculadora.form.modo}
        receta={calculadora.form.receta}
        onGuardarSimulacion={calculadora.guardarComoSimulacion}
      />
      <ModalConfirmarLote
        isOpen={modalConfirmOpen}
        onClose={() => setModalConfirmOpen(false)}
        onConfirmar={handleRegistroExitoso}
        receta={calculadora.form.receta}
        unidades={calculadora.form.unidades}
        costoTotal={calculadora.costoInfo[0]?.costo_total_produccion ?? 0}
        precioUnitario={calculadora.precioUnitario}
        registrando={calculadora.registrando}
      />
    </div>
  );
}
/* [END OF MODIFICATION]: Produccion.jsx — pasa lotes.preview a
   TabCalculadora, lotes.activos + controles de paginación a
   TabProduccionActiva, lotes.historial + controles a TabHistorial.
   onLoteActualizado ahora dispara cargarDatos() completo. */