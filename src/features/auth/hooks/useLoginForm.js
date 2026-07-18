/* [FILE]: src/features/auth/hooks/useLoginForm.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de Login.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module auth/hooks/useLoginForm
 * @description Estado y lógica completa del formulario de login —
 * intentos fallidos, cooldown de 5s tras 3 fallos, y traducción de
 * errores de authService a mensajes de usuario. Extraído de Login.jsx.
 * Import relativo a useAuth (mismo directorio) en vez de vía barrel
 * '@/features/auth' — mismo criterio ya usado en useInactividad.js
 * para evitar dependencia circular con el propio barrel del feature.
 */
import { useState } from 'react';
import { useAuth } from './useAuth';
import { validarCredenciales } from '../utils/loginValidation';

const dev = (...args) => { if (import.meta.env.DEV) console.log(...args); };

export function useLoginForm() {
  const { login } = useAuth();

  const [username, setUsername]               = useState('');
  const [password, setPassword]                 = useState('');
  const [isLoading, setIsLoading]               = useState(false);
  const [errorMessage, setErrorMessage]         = useState('');
  const [intentosFallidos, setIntentosFallidos] = useState(0);
  const [cooldownActivo, setCooldownActivo]     = useState(false);
  const [cooldownSegundos, setCooldownSegundos] = useState(0);

  const handleUsernameChange = (valor) => {
    setUsername(valor);
    if (errorMessage) setErrorMessage('');
  };

  const handlePasswordChange = (valor) => {
    setPassword(valor);
    if (errorMessage) setErrorMessage('');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (isLoading || cooldownActivo) return;

    const errorValidacion = validarCredenciales(username, password);
    if (errorValidacion) {
      setErrorMessage(errorValidacion);
      return;
    }

    dev('[LOGIN SUBMIT] Iniciando login...', { username });

    try {
      setIsLoading(true);
      setErrorMessage('');

      await login(username.trim(), password);

      dev('[LOGIN SUBMIT] Login exitoso');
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

  return {
    username, password,
    isLoading, errorMessage,
    cooldownActivo, cooldownSegundos,
    handleUsernameChange, handlePasswordChange,
    handleAuthSubmit,
  };
}
/* [END OF MODIFICATION]: useLoginForm.js — nuevo hook, extrae toda la
   lógica de submit/cooldown/validación sin cambios de comportamiento.
   Mismos mensajes de error exactos, mismo umbral de 3 intentos, mismo
   cooldown de 5s. dev() replica el helper local ya usado en
   AuthContext.jsx (console.log solo en import.meta.env.DEV). */