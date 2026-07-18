/* [FILE]: src/shared/components/PasswordInput.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de Login.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module shared/components/PasswordInput
 * @description Campo de contraseña con toggle de mostrar/ocultar.
 * Extraído de Login.jsx — el showPassword que antes vivía en el
 * componente padre se internaliza aquí (ningún otro consumidor lo
 * necesitaba). Puesto en shared/ porque es candidato natural a
 * reutilizarse si aparece otro campo de contraseña (ej. futuro cambio
 * de clave desde el perfil del usuario).
 *
 * @param {object}   props
 * @param {string}   props.id
 * @param {string}   props.value
 * @param {Function} props.onChange
 * @param {string}   [props.placeholder='••••••••••••']
 * @param {string}   [props.autoComplete='current-password']
 */
import { useState } from 'react';

export function PasswordInput({
  id,
  value,
  onChange,
  placeholder = '••••••••••••',
  autoComplete = 'current-password',
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={showPassword ? 'text' : 'password'}
        required
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full bg-white text-sm pl-4 pr-11 py-3 rounded-xl border border-[#c18276]/30 text-[#2A1B14] placeholder-[#2A1B14]/25 focus:outline-none focus:ring-1 focus:ring-[#4a1521] focus:border-[#4a1521] focus:shadow-sm hover:border-[#c18276]/60 transition-all duration-300"
      />
      <button
        type="button"
        tabIndex="-1"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-3.5 top-3 text-[#c18276] hover:text-[#4a1521] p-1 text-xs focus:outline-none transition-colors"
        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {showPassword ? (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
            <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
          </svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        )}
      </button>
    </div>
  );
}
/* [END OF MODIFICATION]: PasswordInput.jsx — nuevo componente
   compartido. Mismos íconos SVG exactos (eye/eye-off), mismo
   comportamiento de toggle, tabIndex="-1" preservado (el toggle no
   entra en el flujo de Tab del formulario, igual que antes). */