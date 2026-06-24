/* [FILE]: src/features/almacen/hooks/useInsumoForm.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — primer test del proyecto, sin red, sin mocks
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Test unitario de calcularSimilitud (Levenshtein).
 *    Función pura, sin red — el candidato ideal para el primer test
 *    del proyecto. Cubre casos que nunca se verificaron formalmente:
 *    idénticas, vacías, tildes/mayúsculas, y el umbral real usado en
 *    producción (SIMILITUD_TYPO_THRESHOLD = 0.72).
 * ------------------------------------------------------------
 */
import { describe, it, expect } from 'vitest';
import { calcularSimilitud } from './useInsumoForm';

describe('calcularSimilitud (Levenshtein)', () => {
  it('retorna 1.0 para strings idénticos', () => {
    expect(calcularSimilitud('Leche Condensada', 'Leche Condensada')).toBe(1.0);
  });

  it('retorna 1.0 ignorando diferencias de mayúsculas/espacios al inicio o final', () => {
    expect(calcularSimilitud('  Leche Condensada  ', 'leche condensada')).toBe(1.0);
  });

  it('retorna 0.0 si alguno de los dos strings está vacío', () => {
    expect(calcularSimilitud('', 'Leche')).toBe(0.0);
    expect(calcularSimilitud('Leche', '')).toBe(0.0);
    expect(calcularSimilitud('', '')).toBe(1.0); // caso límite: ambos vacíos → m === n → 1.0
  });

  it('detecta un typo de una sola letra con similitud alta (> 0.72, el umbral real de producción)', () => {
    // "Leche Condensada" vs "Lche Condensada" — 1 letra faltante
    const score = calcularSimilitud('Leche Condensada', 'Lche Condensada');
    expect(score).toBeGreaterThan(0.72);
  });

  it('NO detecta similitud entre palabras completamente distintas', () => {
    const score = calcularSimilitud('Leche Condensada', 'Harina de Trigo');
    expect(score).toBeLessThan(0.72);
  });

  it('es simétrica: similitud(a, b) === similitud(b, a)', () => {
    const a = calcularSimilitud('Mantequilla', 'Mantekilla');
    const b = calcularSimilitud('Mantekilla', 'Mantequilla');
    expect(a).toBe(b);
  });
});
/* [END OF MODIFICATION]: primer test del proyecto — calcularSimilitud
   cubierto con 6 casos, incluyendo el umbral real de producción. */
