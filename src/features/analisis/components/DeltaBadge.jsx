/* [FILE]: src/features/analisis/components/DeltaBadge.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — componente compartido, reutilizado en KpisFinancieros y TopRecetasCard
*/
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

/**
 * @param {object}  props
 * @param {number|null} props.valor - porcentaje, o null si no hay dato de comparación
 * @param {boolean} [props.invertido=false] - true si un valor negativo es BUENO
 *   (no se usa hoy, pero deja el componente listo para métricas tipo "costo" donde bajar es positivo)
 */
export function DeltaBadge({ valor, invertido = false }) {
  if (valor === null || valor === undefined) {
    return <span className="text-xs" style={{ color: 'var(--morae-text-soft)' }}>Sin dato previo</span>;
  }

  const esPositivo = invertido ? valor < 0 : valor > 0;
  const esNeutro   = valor === 0;
  const Icon       = esNeutro ? Minus : valor > 0 ? ArrowUp : ArrowDown;
  const color      = esNeutro ? 'var(--morae-text-muted)' : esPositivo ? 'var(--morae-success-text)' : 'var(--morae-error-text)';

  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color }}>
      <Icon size={12} strokeWidth={2.2} />
      {valor > 0 ? '+' : ''}{valor}% vs período previo
    </span>
  );
}
/* [END OF MODIFICATION]: DeltaBadge.jsx — nuevo componente compartido */