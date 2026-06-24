/* [FILE]: vite.config.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — agrega bloque `test` de Vitest sobre la config existente
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Este es un EJEMPLO de cómo debe quedar tu
 *    vite.config.js — no lo reemplaces a ciegas. Solo se agrega
 *    el bloque `test: {...}` y el import de `path`. Tu alias `@/`
 *    actual (new URL('./src', import.meta.url).pathname) se conserva
 *    intacto — Vitest lo reutiliza automáticamente porque lee del
 *    mismo resolve.alias que usa Vite para desarrollo/build.
 *
 *    AJUSTA este archivo fusionando solo el bloque `test` con tu
 *    config real — no tengo tu vite.config.js actual en contexto,
 *    así que no puedo generar el diff exacto. Si tu archivo difiere
 *    de esta estructura base, pégamelo y te doy el diff real.
 * ------------------------------------------------------------
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': new URL('./src', import.meta.url).pathname,
    },
  },

  // ── Bloque nuevo — configuración de Vitest ──────────────────
  test: {
    environment: 'jsdom',       // simula DOM para hooks/componentes de React
    globals: true,              // permite usar describe/it/expect sin importarlos
    setupFiles: './src/test/setup.js',
  },
});
/* [END OF MODIFICATION]: bloque `test` agregado — reutiliza el alias
   @/ existente, no lo duplica. */
