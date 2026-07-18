/* [FILE]: src/components/Layout/MoraeBrand.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de DashboardLayout.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module components/Layout/MoraeBrand
 * @description Isotipo (círculo + M estilizada + punto) y logo completo
 * de marca. MoraeLogo usa MoraeIsotipo internamente — se mantienen en
 * el mismo archivo por alta cohesión. MoraeIsotipo también se exporta
 * suelto porque el sidebar colapsado lo usa solo, sin el texto.
 */
export function MoraeIsotipo({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="22 22 156 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle
        cx="100" cy="100" r="78"
        stroke="var(--morae-vino)" strokeWidth="1.4"
      />
      <path
        d="M 62 138 L 62 88 Q 62 66, 82 66 Q 100 66, 100 102
           Q 100 66, 118 66 Q 138 66, 138 88 L 138 138"
        stroke="var(--morae-vino)" strokeWidth="2.8"
        strokeLinecap="round" strokeLinejoin="round"
      />
      <circle cx="100" cy="56" r="2.2" fill="var(--morae-vino)" />
    </svg>
  );
}

export function MoraeLogo() {
  return (
    <div className="flex items-center gap-3">
      <MoraeIsotipo size={36} />
      <div className="flex flex-col leading-none">
        <span
          className="font-serif italic text-2xl leading-none"
          style={{ color: 'var(--morae-vino)' }}
        >
          Morae
        </span>
        <span
          className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.22em]"
          style={{ color: 'var(--morae-text-muted)' }}
        >
          Sweet Control v2.0
        </span>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: MoraeBrand.jsx — extraído sin cambios visuales */