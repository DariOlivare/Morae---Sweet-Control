/* [FILE]: src/features/almacen/components/ModalCorreccionCosto.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: BugFix — compresión vertical: cantidad+costo en grid-cols-2 (mismo patrón que BloqueCantidadCosto.jsx), spacing reducido, max-height+scroll como red de seguridad
*/
import { useState, useEffect, useRef } from 'react';
import { Wrench, ArrowUp, ArrowDown, AlertTriangle } from 'lucide-react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';

const UMBRAL_CAMBIO_SIGNIFICATIVO = 0.5; // 50%

const MOTIVOS_PRESET = [
  { value: '', label: 'Selecciona un motivo frecuente (opcional)...' },
  { value: 'Error de digitación en la cantidad o costo registrado originalmente.', label: 'Error de digitación' },
  { value: 'Ajuste tras auditoría física de inventario — discrepancia detectada en conteo.', label: 'Auditoría física de inventario' },
  { value: 'Corrección por unidad de medida mal registrada en la compra original.', label: 'Unidad de medida incorrecta' },
  { value: 'Registro duplicado corregido — se ajusta para reflejar la cantidad/costo real.', label: 'Registro duplicado' },
  { value: '__otro__', label: 'Otro (redactar manualmente)' },
];

const DeltaIndicador = ({ valor }) => {
  if (valor === 0) return null;
  const esIncremento = valor > 0;
  const Icon = esIncremento ? ArrowUp : ArrowDown;
  const color = esIncremento ? 'var(--morae-error-text)' : 'var(--morae-success-text)';
  return <Icon size={12} strokeWidth={2.4} style={{ color, display: 'inline', verticalAlign: 'middle' }} />;
};

export function ModalCorreccionCosto({ isOpen, insumo, loading, onConfirmar, onClose }) {
  const [nuevaCantidad, setNuevaCantidad] = useState('');
  const [nuevoCosto,    setNuevoCosto]    = useState('');
  const [motivo,        setMotivo]        = useState('');
  const [motivoPreset,  setMotivoPreset]  = useState('');
  const [confirmoCambioGrande, setConfirmoCambioGrande] = useState(false);
  const [intentoInvalido, setIntentoInvalido] = useState(false);

  const inputCantidadRef = useRef(null);
  const { containerRef, titleId } = useModalAccesible(isOpen, onClose);

  useEffect(() => {
     if (isOpen && insumo) {
      /* eslint-disable react-hooks/set-state-in-effect -- reset intencional de
         TODO el form al abrir el modal para un insumo (patrón estándar de
         inicialización de modal), no es sincronización con un sistema externo */
       setNuevaCantidad(insumo.cantidad_comprada?.toString() ?? '');
       setNuevoCosto(insumo.costo_total?.toString() ?? '');
       setMotivo('');
       setMotivoPreset('');
       setConfirmoCambioGrande(false);
       setIntentoInvalido(false);
      /* eslint-enable react-hooks/set-state-in-effect */
 
       const t = setTimeout(() => {
         inputCantidadRef.current?.focus();
         inputCantidadRef.current?.select();
       }, 50);
       return () => clearTimeout(t);
     }
     
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberado: reinicia solo al cambiar isOpen/insumo.id, no ante cada mutación de sus campos (evita resetear el form mientras el admin edita)
  }, [isOpen, insumo?.id]);

  if (!isOpen || !insumo) return null;

  const cantidadActual = parseFloat(insumo.cantidad_comprada) || 0;
  const costoActual    = parseFloat(insumo.costo_total) || 0;
  const cantidadNueva  = parseFloat(nuevaCantidad);
  const costoNuevo     = parseFloat(nuevoCosto);

  const deltaCantidad = (isNaN(cantidadNueva) ? cantidadActual : cantidadNueva) - cantidadActual;
  const deltaCosto    = (isNaN(costoNuevo) ? costoActual : costoNuevo) - costoActual;

  const motivoValido   = motivo.trim().length >= 10;
  const valoresValidos = !isNaN(cantidadNueva) && cantidadNueva >= 0 && !isNaN(costoNuevo) && costoNuevo >= 0;
  const hayCambioReal  = deltaCantidad !== 0 || deltaCosto !== 0;

  const pctCambioCantidad = cantidadActual > 0 ? Math.abs(deltaCantidad) / cantidadActual : 0;
  const pctCambioCosto    = costoActual > 0 ? Math.abs(deltaCosto) / costoActual : 0;
  const esCambioGrande    = pctCambioCantidad > UMBRAL_CAMBIO_SIGNIFICATIVO || pctCambioCosto > UMBRAL_CAMBIO_SIGNIFICATIVO;
  const requiereConfirmacionExtra = esCambioGrande && !confirmoCambioGrande;

  const esValido = valoresValidos && motivoValido && hayCambioReal && !requiereConfirmacionExtra;

  const handleConfirmar = () => {
    if (!esValido) {
      setIntentoInvalido(true);
      setTimeout(() => setIntentoInvalido(false), 400);
      return;
    }
    onConfirmar({ deltaCantidad, deltaCosto, motivo: motivo.trim() });
  };

  const handleClose = () => {
    if (loading) return;
    onClose();
  };

  const handleSeleccionarPreset = (e) => {
    const valor = e.target.value;
    setMotivoPreset(valor);
    if (valor && valor !== '__otro__') setMotivo(valor);
  };

  const fmtDelta = (n) => `${n > 0 ? '+' : ''}${n.toLocaleString('es-CO', { maximumFractionDigits: 4 })}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.30)' }}
      onClick={handleClose}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`card-morae w-full max-w-md morae-scale-up flex flex-col ${intentoInvalido ? 'animate-shake' : ''}`}
        style={{ maxHeight: '92vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header — más compacto (py-4 en vez de p-5) */}
        <div
          className="flex items-center gap-3 px-5 py-4 border-b shrink-0"
          style={{ borderColor: 'var(--morae-border-soft)', backgroundColor: 'var(--morae-warning-bg)' }}
        >
          <span
            className="grid place-items-center rounded-full shrink-0"
            style={{ width: 32, height: 32, backgroundColor: 'white' }}
          >
            <Wrench size={15} strokeWidth={1.8} style={{ color: 'var(--morae-warning-text)' }} />
          </span>
          <div className="min-w-0">
            <p className="eyebrow-morae" style={{ color: 'var(--morae-warning-text)' }}>Corrección administrativa</p>
            <h3 id={titleId} className="font-serif text-base leading-tight truncate" style={{ color: 'var(--morae-espresso)' }}>
              {insumo.nombre}
            </h3>
          </div>
        </div>

        {/* Cuerpo — scrollable, spacing comprimido */}
        <div className="p-5 space-y-3.5 overflow-y-auto min-h-0">

          <div
            className="grid grid-cols-2 gap-3 p-2.5 rounded-md text-xs"
            style={{ backgroundColor: 'var(--morae-ivory)', border: '1px solid var(--morae-border-soft)' }}
          >
            <div>
              <p style={{ color: 'var(--morae-text-muted)' }}>Cantidad actual</p>
              <p className="font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
                {cantidadActual.toLocaleString('es-CO')} {insumo.unidad_medida}
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--morae-text-muted)' }}>Costo actual</p>
              <p className="font-semibold mt-0.5" style={{ color: 'var(--morae-espresso)' }}>
                ${costoActual.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {/* Cantidad + Costo — mismo patrón grid-cols-2 que BloqueCantidadCosto.jsx,
              antes eran 2 bloques full-width apilados (causa principal de la altura extra) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="eyebrow-morae block mb-1.5">
                Cantidad ({insumo.unidad_medida})
              </label>
              <input
                ref={inputCantidadRef}
                type="number" min="0" step="any" disabled={loading}
                value={nuevaCantidad}
                onChange={e => setNuevaCantidad(e.target.value)}
                onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                className="input-morae-box"
              />
            </div>
            <div>
              <label className="eyebrow-morae block mb-1.5">Costo total ($)</label>
              <input
                type="number" min="0" step="any" disabled={loading}
                value={nuevoCosto}
                onChange={e => setNuevoCosto(e.target.value)}
                onKeyDown={e => ['e','E','+','-'].includes(e.key) && e.preventDefault()}
                className="input-morae-box"
              />
            </div>
          </div>

          {(deltaCantidad !== 0 || deltaCosto !== 0) && valoresValidos && (
            <div
              className="p-2.5 rounded-md text-xs"
              style={{ backgroundColor: 'var(--morae-warning-bg)', border: '1px solid var(--morae-warning-border)' }}
            >
              <p className="font-semibold mb-1" style={{ color: 'var(--morae-warning-text)' }}>
                Esta capa de ajuste registrará:
              </p>
              <div className="flex justify-between items-center">
                <span style={{ color: 'var(--morae-warning-text)' }}>Δ Cantidad</span>
                <span className="font-semibold flex items-center gap-1" style={{ color: 'var(--morae-warning-text)' }}>
                  <DeltaIndicador valor={deltaCantidad} />
                  {fmtDelta(deltaCantidad)} {insumo.unidad_medida}
                </span>
              </div>
              <div className="flex justify-between items-center mt-0.5">
                <span style={{ color: 'var(--morae-warning-text)' }}>Δ Costo</span>
                <span className="font-semibold flex items-center gap-1" style={{ color: 'var(--morae-warning-text)' }}>
                  <DeltaIndicador valor={deltaCosto} />
                  ${fmtDelta(deltaCosto)}
                </span>
              </div>
            </div>
          )}

          {esCambioGrande && (
            <div
              className="p-2.5 rounded-md text-xs flex items-start gap-2"
              style={{ backgroundColor: 'var(--morae-error-bg)', border: '1px solid var(--morae-error-border)' }}
            >
              <AlertTriangle size={15} strokeWidth={1.8} className="shrink-0 mt-0.5" style={{ color: 'var(--morae-error-text)' }} />
              <div className="flex-1">
                <p className="font-semibold mb-1" style={{ color: 'var(--morae-error-text)' }}>
                  Este ajuste supera el 50% del valor actual.
                </p>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmoCambioGrande}
                    onChange={e => setConfirmoCambioGrande(e.target.checked)}
                    disabled={loading}
                  />
                  <span style={{ color: 'var(--morae-error-text)' }}>Confirmo que este cambio es intencional</span>
                </label>
              </div>
            </div>
          )}

          {/* Preset + motivo — combinados con menos espacio entre ellos */}
          <div>
            <label className="eyebrow-morae block mb-1.5">
              Motivo frecuente <span className="normal-case font-normal tracking-normal" style={{ color: 'var(--morae-text-muted)' }}>(opcional)</span>
            </label>
            <select
              value={motivoPreset}
              onChange={handleSeleccionarPreset}
              disabled={loading}
              className="input-morae-box mb-2"
            >
              {MOTIVOS_PRESET.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>

            <label className="eyebrow-morae block mb-1.5">
              Motivo de la corrección <span className="normal-case font-normal tracking-normal" style={{ color: 'var(--morae-text-muted)' }}>(mín. 10 caracteres)</span>
            </label>
            <textarea
              value={motivo}
              onChange={e => setMotivo(e.target.value)}
              placeholder="Ej: Error de digitación en la compra del 03/07, cantidad real era 800g no 8000g."
              rows={2}
              maxLength={300}
              disabled={loading}
              className="input-morae-box resize-none"
              style={{ borderColor: (intentoInvalido && !motivoValido) ? 'var(--morae-error-text)' : undefined }}
            />
            <p className="text-right text-xs mt-0.5" style={{ color: 'var(--morae-text-soft)' }}>
              {motivo.length}/300
            </p>
          </div>

          <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>
            Crea una capa de ajuste nueva en el historial FIFO — no modifica compras anteriores.
          </p>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-5 py-4 border-t shrink-0" style={{ borderColor: 'var(--morae-border-soft)' }}>
          <button
            type="button" onClick={handleClose} disabled={loading}
            className="btn-morae-ghost flex-1 justify-center"
            style={{ border: '1px solid var(--morae-border)' }}
          >
            Cancelar
          </button>
          <button
            type="button" onClick={handleConfirmar} disabled={loading}
            className="flex-1 justify-center flex items-center gap-2 rounded text-sm font-medium py-2"
            style={{ backgroundColor: 'var(--morae-warning-text)', color: 'white', opacity: esValido ? 1 : 0.6 }}
          >
            {loading
              ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Corrigiendo…</>
              : 'Confirmar corrección'
            }
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: ModalCorreccionCosto.jsx v3 — cantidad/costo
   pasan a grid-cols-2 (misma técnica que BloqueCantidadCosto.jsx),
   header/spacing/paddings comprimidos (~30% menos altura estimada),
   y el modal ahora es flex-col con maxHeight:92vh + overflow-y-auto
   en el cuerpo como red de seguridad para pantallas bajas (ya no
   debería ser necesario bajar el zoom del navegador). Lógica de
   validación, RPC, y contrato de onConfirmar 100% intactos — cero
   cambios de comportamiento, solo layout. */