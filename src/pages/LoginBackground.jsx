/* [FILE]: src/pages/LoginBackground.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de Login.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module pages/LoginBackground
 * @description Capa decorativa de Login.jsx — marcas de agua de texto
 * (opacidad casi imperceptible) + trazados SVG curvos asimétricos.
 * Sin props, sin estado, aria-hidden implícito vía pointer-events-none
 * y select-none (mismo criterio que FondoAmbiental.jsx en
 * DashboardLayout.jsx, aunque aquí no se marcó aria-hidden
 * explícitamente en el SVG — se preserva tal cual estaba).
 */
export function LoginBackground() {
  return (
    <>
      <div className="absolute inset-0 select-none pointer-events-none overflow-hidden font-serif" aria-hidden="true">
        <span className="absolute text-[9rem] lg:text-[14rem] font-bold tracking-tighter top-[-4%] left-[-5%] rotate-[-12deg]" style={{ color: 'var(--morae-vino)', opacity: 0.02 }}>
          Morae
        </span>
        <span className="absolute text-[6rem] lg:text-[8rem] font-medium tracking-wide bottom-[8%] left-[2%] rotate-[6deg]" style={{ color: 'var(--morae-terracota)', opacity: 0.03 }}>
          Mini Donas
        </span>
        <span className="absolute text-[5.5rem] lg:text-[7.5rem] font-light tracking-widest top-[15%] right-[-3%] rotate-[45deg]" style={{ color: 'var(--morae-vino)', opacity: 0.02 }}>
          Postres Fríos
        </span>
        <span className="absolute text-[7rem] lg:text-[9rem] font-semibold bottom-[-2%] right-[10%] rotate-[-8deg]" style={{ color: 'var(--morae-terracota)', opacity: 0.02 }}>
          Gelatinas
        </span>
        <span className="absolute text-[4rem] lg:text-[5rem] font-light italic top-[50%] left-[5%] transform -translate-y-1/2" style={{ color: 'var(--morae-vino)', opacity: 0.015 }}>
          Haute Pâtisserie
        </span>
      </div>

      <svg className="absolute inset-0 w-full h-full pointer-events-none select-none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="fadeLine1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C17060" stopOpacity="0" />
            <stop offset="30%" stopColor="#C17060" stopOpacity="0.25" />
            <stop offset="70%" stopColor="#4A1521" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#4A1521" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="fadeLine2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4A1521" stopOpacity="0" />
            <stop offset="25%" stopColor="#C17060" stopOpacity="0.2" />
            <stop offset="75%" stopColor="#C17060" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#4A1521" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M -100,200 Q 300,50 400,600 T 1500,300" fill="none" stroke="url(#fadeLine1)" strokeWidth="1.2" />
        <path d="M 200,1200 Q 900,400 300,-200" fill="none" stroke="url(#fadeLine2)" strokeWidth="1" />
        <path d="M 1200,1050 Q 600,800 1400,100" fill="none" stroke="url(#fadeLine1)" strokeWidth="0.8" />
      </svg>
    </>
  );
}
/* [END OF MODIFICATION]: LoginBackground.jsx v2 — hex hardcodeados
   migrados a var(--morae-vino)/var(--morae-terracota) donde el token
   existe (los stops de gradiente SVG se quedan en hex porque
   stopColor no resuelve custom properties en todos los navegadores de
   forma consistente dentro de <linearGradient> — riesgo innecesario,
   mismo criterio de FondoAmbiental.jsx que también usa hex ahí).
   Mismos 5 spans, mismos 3 trazados, mismo aria-hidden. */