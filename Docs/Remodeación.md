# SWEET CONTROL — ESTADO GENERAL DEL PROYECTO
**Fecha:** Junio 2026
**Stack:** React + Vite + Tailwind CSS v4 + Supabase (PostgreSQL)
**Repo:** github.com/DariOlivare/Sweet-Control (private)
**Dev env:** WSL/Ubuntu + VS Code + Brave — proyecto en ~/sweet-control

---

## MÓDULOS

| ID  | Módulo                  | Estado                         |
|-----|-------------------------|--------------------------------|
| M01 | Autenticación & Login   | ✅ 100% — Auditado			 |
| M02 | Shell de Navegación     | ✅ 100% — Auditado			 |
| M03 | Almacén de Insumos      | ✅ 100% — Auditado			 |
| M04 | Recetario Maestro       | ⚠️ 70% — Funcional en base,	 |
|     |                         | wizard incompleto post-modular |
| M05 | Producción y Lotes      | 🔲 En cola — sin iniciar		 |
| M06 | Pérdidas y Ganancias    | 🔲 En cola					 |

---

## ARQUITECTURA ACTUAL
src/
├── features/
│   ├── auth/          ✅ hooks + services + barrel
│   ├── almacen/       ✅ hooks + components + barrel
│   └── recetario/     ⚠️ hooks + components + barrel (wizard incompleto)
├── shared/
│   ├── components/
│   │   ├── Toast/             ✅ ToastProvider + Portal
│   │   └── ModalConfirmacion/ ✅ Genérico reutilizable
│   └── tokens.css             ✅ CSS custom properties Morae
├── services/
│   ├── insumosService.js     ✅
│   └── recetasService.js     ✅ (fetch directo para RPCs)
├── pages/
│   ├── Login.jsx             ✅ orquestador
│   ├── Insumos.jsx           ✅ orquestador ~130 líneas
│   └── Recetas.jsx           ⚠️ orquestador ~80 líneas
├── context/AuthContext.jsx   ✅
├── components/Layout/
│   └── DashboardLayout.jsx   ✅
└── backend/supabaseClient.js ✅ localStorage + PKCE

---

## DEUDA TÉCNICA ACTIVA

| ID    | Estado              | Descripción |
|-------|---------------------|-------------|
| DT-04 | ✅ CERRADO          | Insumos.jsx modularizado en features/almacen/ |
| DT-05 | ✅ CERRADO          | window.confirm reemplazado por ModalConfirmacion |
| DT-06 | ⚠️ PENDIENTE        | InsumosPanel.jsx con datos mock, paleta inconsistente. Evaluar eliminar |
| DT-07 | ✅ CERRADO          | Políticas SELECT fantasma eliminadas en insumos + recetas |
| DT-08 | ⚠️ PENDIENTE        | M04 wizard incompleto — funcionalidades del wizard pueden tener comportamientos rotos respecto a versión pre-modularización |
| DT-09 | ⚠️ PENDIENTE        | Re-exports de compatibilidad: src/hooks/useAuth.js y useInactividad.js — eliminar cuando todos los imports apunten a @/features/auth |
| DT-10 | ⚠️ PENDIENTE — P1   | Hex literales hardcodeados (#4A1521, #C18276, #F9F6F0) en componentes. Migrar a var(--morae-*) |
| DT-11 | ⚠️ PENDIENTE — P1   | Playfair Display sin @font-face + font-display:swap. Causa FOIT |

---

## SEGURIDAD — ESTADO POST-AUDITORÍA

- RLS activo en las 6 tablas del sistema ✅
- Vocabulario de roles canónico: admin / operador / visor ✅
- Políticas SELECT con USING(true) eliminadas ✅
- Política ALL con rol 'gerente' fantasma eliminada ✅
- REVOKE PUBLIC en 5 RPCs de escritura ✅
- RPCs de escritura nueva con SECURITY DEFINER + check de rol interno ✅
- Soft-delete invisible en lecturas (insumos y recetas) ✅

---

## PRÓXIMO PASO — M04 RECETARIO (COMPLETAR)

El wizard de recetas quedó funcional en su base pero con
comportamientos incompletos tras la modularización. Antes de
avanzar a M05 se recomienda una sesión de QA sobre:

1. Flujo completo de creación de receta (4 etapas del wizard)
2. Guardado de borrador y reanudación
3. Edición de metadatos de receta existente
4. Modal Ver y Simular con proyección de escala
5. Soft-delete de receta con ModalConfirmacion

**Para iniciar la sesión de M04:** ejecutar `/FRONTEND` y subir:
- src/features/recetario/hooks/useRecetaWizard.js
- src/features/recetario/hooks/useRecetas.js
- src/features/recetario/hooks/useSimulador.js
- src/features/recetario/components/WizardDrawer.jsx
- src/features/recetario/components/RecetaCard.jsx
- src/features/recetario/components/SimularModal.jsx
- src/pages/Recetas.jsx
- src/features/recetario/constants.js
- src/services/recetasService.js

---

## MEJORAS ROADMAP (POST M04)

| Prioridad | Mejora | Decisión |
|-----------|--------|----------|
| P0 ✅     | Arquitectura feature-based | Implementado |
| P0 ✅     | Capa de servicios | Implementado |
| P0 ✅     | ToastProvider | Implementado |
| P0 ✅     | Auditoría RLS + RPCs | Completado |
| P1        | Migrar hex a var(--morae-*) | Pendiente |
| P1        | Playfair Display font-display:swap | Pendiente |
| P1        | Eliminar re-exports obsoletos | Pendiente |
| P2        | TanStack Query (adoptar en M05+) | Pendiente |
| P2        | Lazy loading de rutas | Pendiente |
| P2        | Supabase Realtime en almacén | Pendiente |
| ❌        | Framer Motion | Descartado |
| ❌        | PWA | Descartado |
| ❌        | Storybook | Descartado |