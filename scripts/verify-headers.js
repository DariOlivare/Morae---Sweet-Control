/* [FILE]: scripts/verify-headers.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo script de verificación, no toca build ni runtime
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Ataca el patrón "File cross-save risk" documentado
 *    — archivos con nombres parecidos (useRecetas.js vs
 *    useRecetaWizard.js) que se confunden al copiar desde Descargas.
 *    Lee el comentario [FILE]: al inicio de cada .js/.jsx en src/ y lo
 *    compara contra la ruta real del archivo en disco. Si no coinciden,
 *    lo reporta — típicamente ES el origen del SyntaxError de Vite
 *    ("no provee un export llamado X") antes de que llegues a verlo
 *    en el navegador.
 *
 *    Uso: node scripts/verify-headers.js
 *    (o el atajo: npm run check:headers)
 * ------------------------------------------------------------
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { join, relative } from 'path';

const SRC_DIR = join(process.cwd(), 'src');
const HEADER_REGEX = /\[FILE\]:\s*(.+\.jsx?)/;

let encontrados = 0;
let inconsistencias = 0;

function escanear(dir) {
  for (const entry of readdirSync(dir)) {
    const rutaCompleta = join(dir, entry);
    const stats = statSync(rutaCompleta);

    if (stats.isDirectory()) {
      if (entry === 'node_modules' || entry === 'dist') continue;
      escanear(rutaCompleta);
      continue;
    }

    if (!/\.(js|jsx)$/.test(entry) || entry.endsWith('.test.js')) continue;

    encontrados++;
    const contenido = readFileSync(rutaCompleta, 'utf-8');
    const match = contenido.match(HEADER_REGEX);

    if (!match) continue; // archivo sin header — no es error, solo no verificable

    const rutaDeclarada = match[1].trim().replace(/\s*\*\/?$/, '');
    const rutaReal = 'src/' + relative(SRC_DIR, rutaCompleta).replace(/\\/g, '/');

    if (rutaDeclarada !== rutaReal) {
      inconsistencias++;
      console.log(`⚠️  Posible cross-save:`);
      console.log(`   Archivo real:      ${rutaReal}`);
      console.log(`   Header dice:       ${rutaDeclarada}`);
      console.log('');
    }
  }
}

escanear(SRC_DIR);

console.log(`\n${encontrados} archivos escaneados.`);
if (inconsistencias === 0) {
  console.log('✅ Ningún header inconsistente con su ubicación real.');
} else {
  console.log(`❌ ${inconsistencias} inconsistencia(s) encontrada(s) — revisa antes de correr npm run dev.`);
  process.exit(1);
}
/* [END OF MODIFICATION]: verify-headers.js — nuevo script, cero
   dependencias nuevas (solo fs/path nativos de Node). Detecta el
   patrón exacto de cross-save documentado en memoria del proyecto. */