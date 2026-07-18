/* [FILE]: src/features/recetario/components/EtapaPreparacion.jsx
   [ROLE_STATE]: Frontend Architect & UX/UI Strategist
   [SKILL_ACTIVO]: CodeReview — extracción de WizardDrawer.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Etapa 3 del wizard (solo modo creación) — textarea
 *    de preparación + botón "Sugerir con IA". Versión gemela de la que
 *    aparece inline en EtapaInformacion durante edición, pero con su
 *    propio layout de página completa (sin el campo cantidadBase al lado).
 * ------------------------------------------------------------
 */
import { Sparkles } from 'lucide-react';

export function EtapaPreparacion({ form, onFormChange, sugiriendoIA, onSolicitarSugerenciaIA }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="eyebrow-morae block">Preparación</label>
        <button
          type="button"
          onClick={onSolicitarSugerenciaIA}
          disabled={sugiriendoIA || form.ingredientes.length === 0}
          className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ color: 'var(--morae-terracota)', border: '1px solid var(--morae-border)' }}
        >
          <Sparkles size={12} strokeWidth={1.8} />
          {sugiriendoIA ? 'Generando...' : 'Sugerir con IA'}
        </button>
      </div>
      <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>
        Usa numeración (1. 2. 3.) para organizar los pasos.
      </p>
      <textarea
        rows={10} value={form.preparacion}
        onChange={e => onFormChange('preparacion', e.target.value)}
        placeholder={'1. Prepara los ingredientes...\n2. Mezcla...\n3. Refrigera por 4 horas...'}
        className="input-morae-box resize-none leading-relaxed"
      />
      <p className="text-right text-xs" style={{ color: 'var(--morae-text-soft)' }}>
        {form.preparacion.length} caracteres
      </p>
    </div>
  );
}
/* [END OF MODIFICATION]: EtapaPreparacion.jsx — extraído sin cambios de comportamiento. */