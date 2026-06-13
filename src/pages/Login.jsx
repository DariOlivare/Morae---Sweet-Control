/* [FILE]: src/pages/Login.jsx
   [ROLE]: Interfaz de Autenticación de Alta Gama (ADN Morae)
   [MODIFIED]: Rediseño Estético Radical, Líneas Difuminadas y Tipografías de Fondo por [/FRONTEND]
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: Conecta directamente con AuthContext.jsx. 
 * Transforma el identificador de usuario agregando el dominio interno de forma transparente.
 * ✨ NOTA FRONTEND (Review): Alineado con el Manual de Identidad de Morae.
 * - Fondo: Degradado Champagne/Ivory con marcas de agua de alta transparencia.
 * - Arte Lineal: SVGs asimétricos curvos con desvanecimiento alfa hacia los bordes.
 * - ESLint: Cumplimiento riguroso de reglas de escape y variables en VS Code.
 * ------------------------------------------------------------
 */
import { useState } from 'react';
import { useAuth } from '@/features/auth';

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [intentosFallidos, setIntentosFallidos] = useState(0);
  const [cooldownActivo, setCooldownActivo] = useState(false);
  const [cooldownSegundos, setCooldownSegundos] = useState(0);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
  if (isLoading || cooldownActivo) return;

  const errorValidacion = validarCredenciales();
  if (errorValidacion) {
    setErrorMessage(errorValidacion);
    return;
  }

  console.log('[LOGIN SUBMIT] Iniciando login...', { username });

  try {
    setIsLoading(true);
    setErrorMessage('');

    await login(username.trim(), password);

    console.log('[LOGIN SUBMIT] Login exitoso');
    setErrorMessage('');

  } catch (err) {
    console.error('[LOGIN FAIL]', err.message || err);
    
    const nuevosIntentos = intentosFallidos + 1;
    setIntentosFallidos(nuevosIntentos);

    const mensajeError =
      err.message === 'TIMEOUT'
        ? 'La verificación tardó demasiado. Intenta nuevamente.'
        : err.message === 'NETWORK_ERROR'
        ? 'No se pudo conectar con el servidor. Verifica tu conexión.'
        : nuevosIntentos >= 3
        ? 'Múltiples intentos fallidos. Espera 5 segundos.'
        : 'Credenciales no válidas. Verifique su usuario y contraseña.';

    setErrorMessage(mensajeError);

    if (nuevosIntentos >= 3) {
      setCooldownActivo(true);
      setCooldownSegundos(5);
      const intervalo = setInterval(() => {
        setCooldownSegundos(prev => {
          if (prev <= 1) {
            clearInterval(intervalo);
            setCooldownActivo(false);
            setIntentosFallidos(0);
            setErrorMessage('');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  } finally {
    setIsLoading(false);
  }
};
  const validarCredenciales = () => {
    if (!username.trim() || !password.trim())
      return 'Por favor ingrese sus credenciales de acceso.';
    if (username.includes('@'))
      return 'Ingrese solo su nombre de usuario, sin el dominio (@).';
    if (username.trim().length < 3)
      return 'El nombre de usuario debe tener al menos 3 caracteres.';
    return null;
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-tr from-[#f9f6f0] via-[#FDFBF7] to-[#f5ebd8] flex items-center justify-center font-sans antialiased text-[#2A1B14]">
      
      {/* CAPA DE TEXTO INVISIBLE - Marcas de agua sutiles para detallistas (Opacidad 2%) */}
      <div className="absolute inset-0 select-none pointer-events-none overflow-hidden font-serif">
        <span className="absolute text-[9rem] lg:text-[14rem] font-bold text-[#4a1521]/[0.02] tracking-tighter top-[-4%] left-[-5%] rotate-[-12deg]">
          Morae
        </span>
        <span className="absolute text-[6rem] lg:text-[8rem] font-medium text-[#c18276]/[0.03] tracking-wide bottom-[8%] left-[2%] rotate-[6deg]">
          Mini Donas
        </span>
        <span className="absolute text-[5.5rem] lg:text-[7.5rem] font-light text-[#4a1521]/[0.02] tracking-widest top-[15%] right-[-3%] rotate-[45deg]">
          Postres Fríos
        </span>
        <span className="absolute text-[7rem] lg:text-[9rem] font-semibold text-[#c18276]/[0.02] bottom-[-2%] right-[10%] rotate-[-8deg]">
          Gelatinas
        </span>
        <span className="absolute text-[4rem] lg:text-[5rem] font-light italic text-[#4a1521]/[0.015] top-[50%] left-[5%] transform -translate-y-1/2">
          Haute Pâtisserie
        </span>
      </div>

      {/* ARTE VECTORIAL ASIMÉTRICO - Líneas delgadas curvas que se difuminan hacia los bordes */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none select-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fadeLine1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c18276" stopOpacity="0" />
            <stop offset="30%" stopColor="#c18276" stopOpacity="0.25" />
            <stop offset="70%" stopColor="#4a1521" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#4a1521" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="fadeLine2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4a1521" stopOpacity="0" />
            <stop offset="25%" stopColor="#c18276" stopOpacity="0.2" />
            <stop offset="75%" stopColor="#c18276" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#4a1521" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Trazos Curvos Asimétricos de Lujo */}
        <path d="M -100,200 Q 300,50 400,600 T 1500,300" fill="none" stroke="url(#fadeLine1)" strokeWidth="1.2" />
        <path d="M 200,1200 Q 900,400 300,-200" fill="none" stroke="url(#fadeLine2)" strokeWidth="1" />
        <path d="M 1200,1050 Q 600,800 1400,100" fill="none" stroke="url(#fadeLine1)" strokeWidth="0.8" />
      </svg>

      {/* CONTENEDOR PRINCIPAL DE AUTENTICACIÓN */}
      <main className="relative z-10 w-full max-w-[440px] p-4 mx-auto animate-fadeIn">
        <div className="bg-[#FDFBF7]/85 backdrop-blur-xl border border-[#c18276]/25 rounded-2xl p-8 lg:p-10 shadow-[0_20px_50px_rgba(74,21,33,0.04)]">
          
          {/* LOGO VECTORIAL PREMIUM (NATIVO E IMPECABLE) */}
          <div className="flex flex-col items-center justify-center text-center mb-8">
            <div className="mb-4 relative group">
              {/* Resplandor orgánico detrás del isotipo */}
              <div className="absolute inset-0 bg-[#c18276]/10 rounded-full blur-md group-hover:scale-125 transition-transform duration-500"></div>
              <svg className="relative w-14 h-14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Corona neoclásica — 6 pétalos finos + núcleo central Morae */}
                {[0,60,120,180,240,300].map((deg, i) => {
                  const rad = (deg * Math.PI) / 180;
                  const x1 = 50 + 14 * Math.cos(rad);
                  const y1 = 50 + 14 * Math.sin(rad);
                  const x2 = 50 + 28 * Math.cos(rad);
                  const y2 = 50 + 28 * Math.sin(rad);
                  return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4a1521" strokeWidth="1.8" strokeLinecap="round"/>;
                })}
                {/* Arco exterior neoclásico */}
                <circle cx="50" cy="50" r="34" stroke="#4a1521" strokeWidth="1.5" strokeDasharray="3 4"/>
                {/* Núcleo sólido */}
                <circle cx="50" cy="50" r="10" fill="#4a1521"/>
                {/* Punto central terracota */}
                <circle cx="50" cy="50" r="3.5" fill="#c18276"/>
                {/* Cuatro puntos cardinales en terracota */}
                {[0,90,180,270].map((deg, i) => {
                  const rad = (deg * Math.PI) / 180;
                  return <circle key={i} cx={50 + 34 * Math.cos(rad)} cy={50 + 34 * Math.sin(rad)} r="2" fill="#c18276"/>;
                })}
              </svg>
            </div>
            <h1 className="text-2xl font-serif tracking-widest text-[#4a1521] uppercase font-medium">
              Morae
            </h1>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c18276] font-medium mt-1">
              Sweet Control System
            </span>
          </div>

          {/* MENSAJE DE ERROR DEFENSIVO SANITIZADO */}
          {errorMessage && (
            <div className="mb-5 bg-[#4a1521]/5 border-l-2 border-[#4a1521] px-3 py-2.5 rounded-r-xl text-xs text-[#4a1521] flex items-center gap-2 animate-shake">
              <span>⚠️</span>
              <p className="font-light">{errorMessage}</p>
            </div>
          )}

          {/* FORMULARIO DE ACCESO */}
          <form onSubmit={handleAuthSubmit} className="space-y-5">
            <div>
              <label htmlFor="vault-username" className="block text-[10px] font-medium uppercase tracking-widest text-[#4a1521] mb-1.5">
                Nombre de usuario
              </label>
              <div className="relative">
                <input
                  id="vault-username"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Usuario"
                  value={username}
				  onChange={(e) => { setUsername(e.target.value); if (errorMessage) setErrorMessage(''); }}
				  className="w-full bg-white text-sm px-4 py-3 rounded-xl border border-[#c18276]/30 text-[#2A1B14] placeholder-[#2A1B14]/25 focus:outline-none focus:ring-1 focus:ring-[#4a1521] focus:border-[#4a1521] focus:shadow-sm hover:border-[#c18276]/60 transition-all duration-300"
                />
                <span className="absolute right-3.5 top-3.5 opacity-25 select-none pointer-events-none">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4a1521" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </span>              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="vault-password" className="block text-[10px] font-medium uppercase tracking-widest text-[#4a1521]">
                  Clave para ingreso
                </label>
              </div>
              <div className="relative">
                <input
                  id="vault-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
				  onChange={(e) => { setPassword(e.target.value); if (errorMessage) setErrorMessage(''); }}
				  className="w-full bg-white text-sm pl-4 pr-11 py-3 rounded-xl border border-[#c18276]/30 text-[#2A1B14] placeholder-[#2A1B14]/25 focus:outline-none focus:ring-1 focus:ring-[#4a1521] focus:border-[#4a1521] focus:shadow-sm hover:border-[#c18276]/60 transition-all duration-300"                />
                
                {/* Switch de Visibilidad Exclusivo */}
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
            </div>

            {/* BOTÓN DE ENTRADA CON PREVENCIÓN MULTI-SUBMIT */}
            <button
              type="submit"
              disabled={isLoading}
              className={`group/btn relative overflow-hidden w-full mt-2 text-white text-xs font-semibold uppercase tracking-widest py-3.5 rounded-xl shadow-md transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${                cooldownActivo
                  ? 'bg-[#c18276]/60 cursor-not-allowed'
                  : 'bg-[#4a1521] hover:bg-[#4a1521]/90 hover:scale-[1.01] hover:shadow-lg'
              }`}            >
              {/* Shimmer de marca — solo visible en hover, no en disabled/cooldown */}
              {!isLoading && !cooldownActivo && (
                <span
                  className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none"
                  aria-hidden="true"
                >
                  <span className="absolute top-0 left-[-75%] w-[50%] h-full bg-white/10 skew-x-[-20deg] transition-all duration-700 group-hover/btn:left-[125%]" />
                </span>
              )}
              {isLoading ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin border-2 border-white border-t-transparent rounded-full"></div>
                  <span>Verificando identidad...</span>
                </>
              ) : (
                <span className="relative z-10">
                  {cooldownActivo ? `Espere ${cooldownSegundos}s...` : 'Ingresando al recetario'}
                </span>
              )}
            </button>
          </form>

          {/* PIE DE PÁGINA DE SEGURIDAD MARILÉNE */}
          <footer className="mt-8 pt-5 border-t border-[#c18276]/10 text-center">
            <div className="flex items-center justify-center gap-2">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#c18276" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-50 flex-shrink-0">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              <p className="text-[9px] font-light text-[#2A1B14]/40 tracking-wider">
                Sistema administrativo Morae. Toda interacción auditada bajo protección relacional.
              </p>
            </div>
          </footer>

        </div>
      </main>
    </div>
  );
}
/* [END OF MODIFICATION]: Login.jsx completamente rediseñado con trazados fluidos asimétricos, textos flotantes elegantes y 100% sanitizado para ESLint */