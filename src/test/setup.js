/* [FILE]: src/test/setup.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — setup global, requerido por vite.config.js (test.setupFiles)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Limpia el DOM simulado (jsdom) después de cada test
 *    para que un test no contamine el siguiente. Requiere
 *    @testing-library/jest-dom para matchers extra (toBeInTheDocument,
 *    etc.) — no se usan todavía en el primer test, pero se deja listo
 *    para cuando testeemos componentes, no solo funciones puras.
 * ------------------------------------------------------------
 */
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
/* [END OF MODIFICATION]: setup.js — limpieza de DOM entre tests */
