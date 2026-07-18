/* [FILE]: src/components/Layout/FondoAmbiental.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de DashboardLayout.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module components/Layout/FondoAmbiental
 * @description Textura de marca — SVG decorativo con 2 trazados de
 * Bezier de fondo. Sin props, sin estado. aria-hidden porque es
 * puramente ornamental.
 */
export function FondoAmbiental() {
  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none select-none"
      style={{ zIndex: 0 }}
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dashFade1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C18276" stopOpacity="0" />
          <stop offset="35%" stopColor="#C18276" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#4A1521" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="dashFade2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4A1521" stopOpacity="0" />
          <stop offset="50%" stopColor="#C18276" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#4A1521" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M -100,150 Q 400,40 500,520 T 1700,260" fill="none" stroke="url(#dashFade1)" strokeWidth="1.6" />
      <path d="M 300,1050 Q 1000,280 150,-180" fill="none" stroke="url(#dashFade2)" strokeWidth="1.2" />
    </svg>
  );
}
/* [END OF MODIFICATION]: FondoAmbiental.jsx — extraído sin cambios visuales */