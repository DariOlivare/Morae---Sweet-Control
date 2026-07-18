/* [FILE]: src/pages/LoginLogo.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de Login.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module pages/LoginLogo
 * @description Bloque de identidad de marca del login — isotipo
 * vectorial con glow de hover, título "Morae" y tagline. Sin props,
 * sin estado.
 *
 * NOTA: este isotipo usa valores propios (viewBox 0 0 200 200,
 * strokeWidth 1.1/2.4, punto floral r=1.8) distintos de MoraeIsotipo
 * en DashboardLayout.jsx (viewBox 22 22 156 156, strokeWidth 1.4/2.8,
 * punto r=2.2) — no se unifican en este cambio. Misma decisión ya
 * documentada para CintaIconos.jsx/WizardDrawer.jsx: unificación
 * cross-feature pendiente de aprobación aparte, fuera del alcance de
 * esta ronda (solo Login.jsx).
 */
export function LoginLogo() {
  return (
    <div className="flex flex-col items-center justify-center text-center mb-8">
      <div className="mb-4 relative group">
        <div className="absolute inset-0 bg-[#c18276]/10 rounded-full blur-md group-hover:scale-125 transition-transform duration-500"></div>
        <svg
          className="relative w-14 h-14"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g fill="none" stroke="#4A1521" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="100" cy="100" r="78" strokeWidth="1.1"/>
            <path
              d="M 62 138 L 62 88 Q 62 66, 82 66 Q 100 66, 100 102 Q 100 66, 118 66 Q 138 66, 138 88 L 138 138"
              strokeWidth="2.4"
            />
            <circle cx="100" cy="56" r="1.8" fill="#4A1521"/>
          </g>
        </svg>
      </div>
      <h1 className="text-2xl font-serif tracking-widest text-[#4a1521] uppercase font-medium">
        Morae
      </h1>
      <span className="text-[10px] uppercase tracking-[0.25em] text-[var(--morae-terracota)] font-medium mt-1">
        Sweet Control System
      </span>
    </div>
  );
}
/* [END OF MODIFICATION]: LoginLogo.jsx — extraído sin cambios visuales. */