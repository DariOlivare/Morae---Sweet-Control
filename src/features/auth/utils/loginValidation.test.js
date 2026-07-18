/* [FILE]: src/features/auth/utils/loginValidation.test.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — undécimo test del proyecto, primer test del feature auth, sin red
*/
import { describe, it, expect } from 'vitest';
import { validarCredenciales } from './loginValidation';

describe('validarCredenciales', () => {
  it('rechaza username vacío', () => {
    expect(validarCredenciales('', 'clave123')).toBe('Por favor ingrese sus credenciales de acceso.');
  });

  it('rechaza password vacío', () => {
    expect(validarCredenciales('dario', '')).toBe('Por favor ingrese sus credenciales de acceso.');
  });

  it('rechaza username con solo espacios', () => {
    expect(validarCredenciales('   ', 'clave123')).toBe('Por favor ingrese sus credenciales de acceso.');
  });

  it('rechaza username que incluye "@" (dominio incluido por error)', () => {
    expect(validarCredenciales('dario@sweetcontrol.local', 'clave123')).toBe(
      'Ingrese solo su nombre de usuario, sin el dominio (@).'
    );
  });

  it('rechaza username de menos de 3 caracteres', () => {
    expect(validarCredenciales('da', 'clave123')).toBe(
      'El nombre de usuario debe tener al menos 3 caracteres.'
    );
  });

  it('acepta credenciales válidas — retorna null', () => {
    expect(validarCredenciales('dario', 'clave123')).toBeNull();
  });

  it('la validación de "@" tiene prioridad sobre la de longitud mínima', () => {
    // "a@" tiene 2 caracteres (< 3) Y contiene "@" — confirma el orden
    // real de evaluación: la regla del "@" corta antes de llegar a longitud.
    expect(validarCredenciales('a@', 'clave123')).toBe(
      'Ingrese solo su nombre de usuario, sin el dominio (@).'
    );
  });
});
/* [END OF MODIFICATION]: undécimo test del proyecto — primer test del
   feature auth. 7 casos, incluye el caso de prioridad entre reglas de
   validación (orden real del código: vacío → "@" → longitud). */