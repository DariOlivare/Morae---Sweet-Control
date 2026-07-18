/* [FILE]: src/features/auth/utils/loginValidation.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de Login.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module auth/utils/loginValidation
 * @description Validación pura de credenciales antes de invocar login().
 * Extraída de Login.jsx — antes vivía como closure sobre username/
 * password del componente. Recibe ambos como parámetros explícitos.
 */

/**
 * @param {string} username
 * @param {string} password
 * @returns {string|null} mensaje de error, o null si las credenciales
 *   pasan la validación de formato (no valida contra el backend aquí)
 */
export const validarCredenciales = (username, password) => {
  if (!username.trim() || !password.trim())
    return 'Por favor ingrese sus credenciales de acceso.';
  if (username.includes('@'))
    return 'Ingrese solo su nombre de usuario, sin el dominio (@).';
  if (username.trim().length < 3)
    return 'El nombre de usuario debe tener al menos 3 caracteres.';
  return null;
};
/* [END OF MODIFICATION]: loginValidation.js — nuevo módulo de función
   pura extraída de Login.jsx. Mismas 3 reglas, mismo orden de
   evaluación. */