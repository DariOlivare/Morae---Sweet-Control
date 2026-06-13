## ESTADO DEL SISTEMA: SWEET CONTROL
**Última actualización:** Sesión de refactorización arquitectural.
Estructura modular por features implementada, sistema de auth migrado,
localStorage estabilizado y sistema de notificaciones Toast creado.

### 1. Componentes / Lógica Implementada

**Arquitectura**
- Estructura `src/features/`, `src/shared/`, `src/layout/` creada dentro de `src/`
- Alias `@/` configurado en `vite.config.js` con `import.meta.url` (ESM nativo)
- Patrón establecido: constants → service → hooks → components → index.js (barrel)

**features/auth/**
- `constants.js` — AUTH_DOMAIN, timeouts, ROL_FALLBACK centralizados
- `services/authService.js` — loginConUsername, cerrarSesion, fetchPerfil
- `hooks/useAuth.js` — consumidor del AuthContext con error descriptivo
- `hooks/useInactividad.js` — monitor de inactividad con constante centralizada
- `index.js` — barrel export del feature

**shared/**
- `tokens.css` — paleta Morae completa como CSS custom properties
- `components/Toast/Toast.jsx` — toast individual con barra de progreso
- `components/Toast/ToastProvider.jsx` — contexto global con Portal bottom-right
- `components/Toast/index.js` — barrel export

**Fixes de auth (bugs resueltos)**
- `supabaseClient.js` — migrado a `localStorage` + `autoRefreshToken: true`
- `AuthContext.jsx` — fetchPerfil con timeout 5s, safety timeout 6s,
  único listener `onAuthStateChange` sin `init()` separado
- `Login.jsx` — eliminado `Promise.race` con timeout artificial

### 2. Decisiones Arquitectónicas Tomadas
- **localStorage sobre sessionStorage** — F5 y Ctrl+Shift+R mantienen sesión.
  El token muere con logout explícito, no con cierre de pestaña.
- **autoRefreshToken: true** — el bug de deadlock era específico de sessionStorage.
  Con localStorage el SDK maneja el refresh correctamente.
- **fetchPerfil con Promise.race** — la query a public.perfiles puede colgarse.
  Timeout de 5s garantiza que la UI nunca queda bloqueada indefinidamente.
- **ToastProvider con Portal** — se renderiza fuera del árbol de componentes.
  Independiente de modales y drawers, sin condiciones !isDrawerOpen.
- **Named exports + barrel index.js** — importar desde '@/features/auth',
  nunca desde sub-rutas internas. Reduce tokens en debugging futuro.

### 3. Bugs Conocidos / Deuda Técnica
- **DT-04** — Insumos.jsx (1342 líneas) pendiente de modularizar en
  features/almacen/. Próximo paso inmediato.
- **DT-05** — window.confirm en soft-delete de insumos y recetas.
  Reemplazar por modal propio durante refactorización de almacen.
- **DT-06** — InsumosPanel.jsx con datos mock. Evaluar durante DT-04.
- **src/hooks/useAuth.js y useInactividad.js** — son re-exports de
  compatibilidad hacia features/auth. Eliminar cuando App.jsx y
  DashboardLayout.jsx actualicen sus imports a @/features/auth.
- **Insumos.jsx y Recetas.jsx** — siguen usando hex literales en lugar
  de var(--morae-*). Migrar durante modularización.
- **Notificaciones en Insumos y Recetas** — siguen usando el patrón
  !isDrawerOpen && successNotif. Migrar a useToast() durante DT-04.

### 4. Próximo Paso Sugerido (Next Action)
Iniciar modularización de features/almacen/ (DT-04):
1. Extraer useInsumos.js — toda la lógica de estado y llamadas a Supabase
2. Extraer InsumoCard.jsx — ficha individual (~80 líneas)
3. Extraer InsumoFormAccordion.jsx — formulario de registro/edición (~200 líneas)
4. Extraer HistorialModal.jsx — modal de trazabilidad (~80 líneas)
5. Extraer RevisionModal.jsx — modal de revisión de alertas (~60 líneas)
6. Insumos.jsx queda como orquestador (~100 líneas)
7. Migrar notificaciones a useToast()
8. Reemplazar window.confirm por ModalConfirmacion