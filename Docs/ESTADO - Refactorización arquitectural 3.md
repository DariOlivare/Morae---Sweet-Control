## ESTADO DEL SISTEMA: SWEET CONTROL
**Última actualización:** Modularización features/recetario/ completada.
DT-04 y DT-05 cerrados. Arquitectura feature-based estable en almacén y
recetario. Recetas.jsx reducido a orquestador limpio.

---

### 1. Componentes / Lógica Implementada

**features/recetario/**
- `constants.js` — CATEGORIAS_RECETA, ICONOS_RECETAS, PRESENTACIONES,
  COLORES_ACENTO, FORM_INICIAL, BORRADOR_KEY
- `hooks/useRecetas.js` — cargarDatos, handleEliminar, notificaciones
  migradas a useToast()
- `hooks/useRecetaWizard.js` — wizard 4 etapas, borradores sessionStorage,
  agregarIngrediente, actualizarCantidadIng, handleGuardar
- `hooks/useSimulador.js` — estado y lógica del modal Ver y Simular
- `components/RecetaCard.jsx` — ficha horizontal con ModalConfirmacion
- `components/WizardDrawer.jsx` — drawer lateral con stepper de 4 etapas
- `components/SimularModal.jsx` — modal de proyección de escala
- `index.js` — barrel export completo

**src/pages/Recetas.jsx**
- Reducido a orquestador puro (~80 líneas vs ~700 anteriores)

**Fixes aplicados en esta sesión:**
- Rutas relativas `../../services/` → `@/services/` en los 3 hooks
- Import de `ICONO_CATEGORIA_MAP` eliminado de useRecetaWizard
  (ese mapa es exclusivo de features/almacen/)

**Estado de deuda técnica:**
- DT-04 ✅ CERRADO — Insumos.jsx modularizado
- DT-05 ✅ CERRADO — window.confirm eliminado en Insumos y Recetas
- DT-06 ⚠️ PENDIENTE — InsumosPanel.jsx con datos mock

---

### 2. Decisiones Arquitectónicas Tomadas
- **`@/services/recetasService` en lugar de ruta relativa:** El proyecto
  corre desde `D:\sweet-control` (no `~/sweet-control`). Las rutas
  relativas `../../` desde `features/recetario/hooks/` no resuelven
  correctamente. El alias `@/` es la forma canónica en todo el proyecto.
- **`ICONO_CATEGORIA_MAP` solo en almacén:** El mapeo ícono→categoría
  es lógica de negocio específica de insumos. Las recetas no tienen
  ese comportamiento — el wizard no auto-sugiere categoría por ícono.

---

### 3. Bugs Conocidos / Deuda Técnica
- **M04 Recetario — funcionalidades en construcción:** El módulo es
  funcional en su base (visualización de recetas, filtros, edición
  simple) pero algunas funcionalidades del wizard pueden tener
  comportamientos incompletos respecto a la versión pre-modularización.
  Requiere sesión dedicada de QA y fixes cuando M04 esté priorizado.
- **DT-06 ⚠️ PENDIENTE** — InsumosPanel.jsx con datos mock hardcodeados
  y paleta dark/glassmorphism inconsistente. Evaluar mantener, migrar
  o eliminar.
- **DT-07 ⚠️ PENDIENTE** — Política SELECT doble activa en tabla insumos.
  "Permitir lectura general" (USING true) puede anular el filtro de
  soft-delete. DROP pendiente en próxima sesión de backend.
- **Re-exports de compatibilidad** — `src/hooks/useAuth.js` y
  `useInactividad.js` siguen siendo re-exports hacia `@/features/auth`.
  Eliminar cuando todos los consumidores migren el import directamente.
- **Hex literales en componentes** — Insumos y Recetas usan colores
  hardcodeados en lugar de `var(--morae-*)`. Migrar en sesión de polish.

---

### 4. Próximo Paso Sugerido (Next Action)
Con DT-04 y DT-05 cerrados, quedan dos frentes:

**Opción A — DT-07 Backend (recomendada como siguiente):**
Ejecutar DROP de la política SELECT fantasma en insumos y verificar
que el soft-delete es invisible en lecturas. Iniciar con `/BACKEND`.

**Opción B — M05 Producción y Lotes:**
Diseñar el esquema relacional del módulo de lotes de producción,
triggers de merma y bloqueo transaccional. Iniciar con `/BACKEND`.

**Opción C — QA de M04 Recetario:**
Sesión dedicada a completar y corregir las funcionalidades del wizard
que quedaron incompletas respecto a la versión pre-modularización.
Iniciar con `/FRONTEND` y traer los archivos del recetario.