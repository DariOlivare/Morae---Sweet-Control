/* [FILE]: src/pages/Login.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — migración al design system v3 Editorial (card-morae/btn-morae/input-morae-box/var(--morae-*)), cero cambios de lógica
*/
import { useLoginForm } from '@/features/auth';
import { LoginBackground } from './LoginBackground';
import { LoginLogo } from './LoginLogo';
import { PasswordInput } from '@/shared/components/PasswordInput';

export default function Login() {
  const {
    username, password,
    isLoading, errorMessage,
    cooldownActivo, cooldownSegundos,
    handleUsernameChange, handlePasswordChange,
    handleAuthSubmit,
  } = useLoginForm();

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center font-sans antialiased"
      style={{ background: 'linear-gradient(135deg, var(--morae-champagne) 0%, var(--morae-ivory) 55%, var(--morae-terracota-soft) 100%)' }}
    >
      <LoginBackground />

      <main className="relative z-10 w-full max-w-[440px] p-4 mx-auto animate-fadeIn">
        <div className="card-morae p-8 lg:p-10">

          <LoginLogo />

          {errorMessage && (
            <div
              className="mb-5 px-3 py-2.5 rounded-r text-xs flex items-center gap-2 animate-shake"
              style={{
                backgroundColor: 'var(--morae-error-bg)',
                borderLeft: '2px solid var(--morae-error-text)',
                color: 'var(--morae-error-text)',
              }}
            >
              <span>⚠️</span>
              <p className="font-light">{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-5">
            <div>
              <label htmlFor="vault-username" className="eyebrow-morae block mb-1.5">
                Nombre de usuario
              </label>
              <input
                id="vault-username"
                type="text"
                required
                autoComplete="username"
                placeholder="Usuario"
                value={username}
                onChange={(e) => handleUsernameChange(e.target.value)}
                className="input-morae-box"
              />
            </div>

            <div>
              <label htmlFor="vault-password" className="eyebrow-morae block mb-1.5">
                Clave para ingreso
              </label>
              <PasswordInput
                id="vault-password"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || cooldownActivo}
              className="btn-morae w-full justify-center mt-2 text-xs uppercase tracking-widest py-3.5"
              style={cooldownActivo ? { backgroundColor: 'var(--morae-border-hover)', cursor: 'not-allowed' } : undefined}
            >
              {isLoading ? (
                <>
                  <span className="h-3.5 w-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Verificando identidad...
                </>
              ) : cooldownActivo ? (
                `Espere ${cooldownSegundos}s...`
              ) : (
                'Ingresando al recetario'
              )}
            </button>
          </form>

          <footer className="mt-8 pt-5 text-center" style={{ borderTop: '1px solid var(--morae-border-soft)' }}>
            <p className="text-xs" style={{ color: 'var(--morae-text-soft)' }}>
              Sistema administrativo Morae. Toda interacción auditada.
            </p>
          </footer>

        </div>
      </main>
    </div>
  );
}
/* [END OF MODIFICATION]: Login.jsx v3 — migrado 100% al design system
   v3 Editorial (card-morae, btn-morae, input-morae-box, eyebrow-morae,
   var(--morae-*)), mismo criterio visual que Insumos/Recetas/Producción.
   Cero cambios de comportamiento: useLoginForm y loginValidation
   intactos, mismos mensajes, mismo cooldown de 5s. */