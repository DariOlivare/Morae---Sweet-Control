/* [FILE]: vite.config.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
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

  // ── Configuración de Vitest ──────────────────────────────────
  test: {
    environment: 'jsdom',       // simula DOM para hooks/componentes de React
    globals: true,              // permite usar describe/it/expect sin importarlos
    setupFiles: './src/test/setup.js',
    // pool: 'threads' — el default 'forks' de Vitest 4 tiene un bug
    // conocido de timeout esperando respuesta IPC del worker (reportado
    // en macOS/Linux, no específico de WSL). 'threads' evita el fork de
    // procesos separados y el problema de comunicación entre ellos.
    pool: 'threads',
  },
});
/* [END OF MODIFICATION]: Alias @ con URL ESM nativo — sin __dirname.
   Bloque `test` agregado para Vitest — reutiliza el mismo resolve.alias,
   no lo duplica. pool: 'threads' agregado tras timeout real con el pool
   'forks' default (bug conocido de Vitest 4, issue #8766/#27002). */