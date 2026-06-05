/* [FILE]: postcss.config.js
   [ROLE]: Configuración de Preprocesamiento de Estilos CSS
   [MODIFIED]: Adaptación del Plugin de PostCSS por [/FRONTEND]
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND (Review): Soluciona la separación del plugin de PostCSS
 * nativa de las últimas versiones para asegurar la compilación del ADN Amorae.
 * ------------------------------------------------------------
 */

export default {
  plugins: {
    '@tailwindcss/postcss': {},
    'autoprefixer': {},
  },
}
/* [END OF MODIFICATION]: Configuración actualizada con el paquete independiente */