/* [FILE]: src/features/produccion/components/Produccion/LoteCard.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — Fase 2 WCAG: card clicable accesible por teclado (ítem 6)
*/
import { useState, memo } from 'react';
import { ESTADO_CONFIG } from '../../constants';
import ModalRegistrarVenta  from './ModalRegistrarVenta';
import ModalDetallesLote    from './ModalDetallesLote';
import ModalResolverVencido from './ModalResolverVencido';

// RBAC visual — debe coincidir con el chequeo interno de la RPC
// resolver_lote_vencido (admin/operador). El visor solo puede ver el
// estado del lote, sin interactuar con la resolución.
const ROLES_PUEDEN_RESOLVER = ['admin', 'operador'];

function LoteCardBase({ lote, userRole = 'visor', loading, onVerIngredientes, onRegistrarVenta, onResolverVencido }) {
  const [modalVenta,    setModalVenta]    = useState(false);
  const [modalDetalles, setModalDetalles] = useState(false);
  const [modalResolver, setModalResolver] = useState(false);
  const [ingredientes,  setIngredientes]  = useState([]);
  const [cargandoIng,   setCargandoIng]   = useState(false);

  const puedeResolver = ROLES_PUEDEN_RESOLVER.includes(userRole);
  const config     = ESTADO_CONFIG[lote.estado] ?? ESTADO_CONFIG.sin_ventas;
  const pctVendido = lote.unidades_producidas > 0 ? (lote.unidades_vendidas / lote.unidades_producidas) * 100 : 0;
  const esVencido  = lote.estado === 'vencido' || lote.estado === 'perdida_total';
  const esCerrado  = ['vendido', 'perdida_total', 'reincorporado'].includes(lote.estado);

  const gananciaUnit = lote.precio_unitario - (lote.costo_total / lote.unidades_producidas);
  const gananciaReal = gananciaUnit * lote.unidades_vendidas;

  const fmt    = (n) => `$${Number(n ?? 0).toLocaleString('es-CO', { minimumFractionDigits: 0 })}`;
  const fmtFec = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });

  const abrirDetalles = async () => {
    setModalDetalles(true);
    if (ingredientes.length === 0) {
      setCargandoIng(true);
      setIngredientes(await onVerIngredientes(lote.id));
      setCargandoIng(false);
    }
  };

  const handleVenta = async (loteId, cantidad) => {
    if (await onRegistrarVenta(loteId, cantidad)) setModalVenta(false);
  };
  const handleResolver = async (loteId, tipo) => {
    if (await onResolverVencido(loteId, tipo)) setModalResolver(false);
  };

  return (
    <>
      <div
        className="card-morae overflow-hidden transition-all duration-200"
        style={{ cursor: esVencido && !esCerrado && puedeResolver ? 'pointer' : 'default' }}
        role={esVencido && !esCerrado && puedeResolver ? 'button' : undefined}
        tabIndex={esVencido && !esCerrado && puedeResolver ? 0 : undefined}
        aria-label={esVencido && !esCerrado && puedeResolver ? `Resolver lote vencido ${lote.codigo_lote}` : undefined}
        onClick={() => esVencido && !esCerrado && puedeResolver && setModalResolver(true)}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && esVencido && !esCerrado && puedeResolver) {
            e.preventDefault();
            setModalResolver(true);
          }
        }}
      >
        <div style={{ height: 3, backgroundColor: esVencido ? '#EF4444' : 'var(--morae-secondary)' }} />

        <div className="px-4 pt-4 pb-3 flex items-start justify-between">
          <div className="flex items-center gap-2 min-w-0">
            {lote.recetas?.imagen_url ? (
              <img
                src={lote.recetas.imagen_url}
                alt={lote.recetas.nombre}
                className="shrink-0 rounded object-cover"
                style={{ width: 32, height: 32 }}
              />
            ) : (
              <span className="text-2xl shrink-0">{lote.recetas?.icono ?? '🍰'}</span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: 'var(--morae-espresso)' }}>{lote.recetas?.nombre}</p>
              <p className="data-label-morae mt-0.5">{lote.codigo_lote} · {fmtFec(lote.fecha_produccion)}</p>
            </div>
          </div>
          <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium border ml-2 ${config.bg} ${config.border} ${config.texto}`}>
            {config.label}
          </span>
        </div>

        <div className="px-4 mb-3">
          <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--morae-border-soft)' }}>
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pctVendido}%`, backgroundColor: esVencido && pctVendido < 100 ? '#EF4444' : '#10B981' }} />
          </div>
          <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--morae-text-muted)' }}>
            <span>{lote.unidades_vendidas} vendidas</span>
            <span>{lote.unidades_producidas} totales</span>
          </div>
        </div>

        <div className="px-4 pb-3 grid grid-cols-3 gap-2 text-center">
          {[
            { label: 'Costo',      valor: fmt(lote.costo_total) },
            { label: 'Precio/und', valor: fmt(lote.precio_unitario) },
            { label: esVencido && pctVendido < 100 ? 'Pérdida' : 'Ganancia', valor: fmt(gananciaReal), color: gananciaReal >= 0 ? 'var(--morae-success-text)' : 'var(--morae-error-text)' },
          ].map(m => (
            <div key={m.label} className="rounded py-1.5" style={{ backgroundColor: 'var(--morae-ivory)' }}>
              <p className="text-xs font-semibold" style={{ color: m.color ?? 'var(--morae-espresso)' }}>{m.valor}</p>
              <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>{m.label}</p>
            </div>
          ))}
        </div>

        <div className="px-4 pb-4 flex gap-2" onClick={e => e.stopPropagation()}>
          <button onClick={abrirDetalles} className="flex-1 py-1.5 rounded text-xs font-medium transition-all" style={{ border: '1px solid var(--morae-border)', color: 'var(--morae-terracota)' }}>
            Detalles
          </button>
          {!esCerrado && !esVencido && (
            <button onClick={() => setModalVenta(true)} disabled={loading} className="btn-morae flex-1 justify-center text-xs disabled:opacity-50">
              {loading ? 'Guardando…' : 'Registrar venta'}
            </button>
          )}
          {esVencido && !esCerrado && puedeResolver && (
            <button onClick={() => setModalResolver(true)} className="flex-1 py-1.5 rounded text-xs font-bold" style={{ backgroundColor: '#7F1D1D', color: 'white' }}>
              Resolver
            </button>
          )}
        </div>
      </div>

      <ModalRegistrarVenta isOpen={modalVenta} onClose={() => setModalVenta(false)} onConfirmar={handleVenta} lote={lote} loading={loading} />
      <ModalDetallesLote isOpen={modalDetalles} onClose={() => setModalDetalles(false)} lote={lote} ingredientes={ingredientes} cargando={cargandoIng} />
      <ModalResolverVencido isOpen={modalResolver} onClose={() => setModalResolver(false)} onResolver={handleResolver} lote={lote} loading={loading} />
    </>
  );
}

export const LoteCard = memo(LoteCardBase);
export default LoteCard;
/* [END OF MODIFICATION]: LoteCard.jsx — el <div> solo se vuelve
   role="button"/tabIndex=0/con onKeyDown cuando REALMENTE es
   interactivo (lote vencido + rol con permiso). En cualquier otro caso
   (lote normal, o visor sin permiso) el div queda sin esos atributos —
   evita anunciar "botón" a un lector de pantalla sobre algo que no hace
   nada al presionar Enter. Los botones internos (Detalles/Registrar
   venta/Resolver) siguen con su propio onClick={e => e.stopPropagation()}
   intacto, sin cambios. */