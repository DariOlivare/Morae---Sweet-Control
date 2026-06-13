## ESTADO DEL SISTEMA: SWEET CONTROL
**Última actualización:** Cierre de DT-04 — Insumos.jsx refactorizado de
1,342 líneas a orquestador limpio. Arquitectura features/almacen/ completa.
RPC dar_de_baja_insumo creada y corregida (UUID). Soft-delete operativo.

---

### 1. Componentes / Lógica Implementada

**features/almacen/ (DT-04 — CERRADO)**
- `constants.js` — CATEGORIAS, ICONOS_CINTA, ICONO_CATEGORIA_MAP,
  UNIDADES_MEDIDA, FORM_INICIAL, DIAS_ALERTA_INACTIVIDAD, umbral Levenshtein
- `hooks/useInsumos.js` — fetchInsumos, handleSoftDelete (vía RPC),
  handleMarcarRevision, actionLoading. Notificaciones migradas a useToast()
- `hooks/useInsumoForm.js` — estado de formulario, dirty check,
  validaciones, evaluación anti-typos Levenshtein, handleIconoSelect,
  handleSubmit (INSERT vía RPC / UPDATE directo)
- `components/InsumoCard.jsx` — ficha individual con ModalConfirmacion
  integrado. window.confirm eliminado (DT-05 parcialmente cerrado)
- `components/InsumoFormAccordion.jsx` — formulario visual desacoplado,
  cinta de íconos, vista previa en tiempo real, banners de alerta
- `components/HistorialModal.jsx` — timeline de trazabilidad inmutable
- `components/RevisionModal.jsx` — acknowledge de alertas de inactividad
- `index.js` — barrel export completo

**shared/components/ModalConfirmacion/ (DT-05 — parcialmente cerrado)**
- `ModalConfirmacion.jsx` — modal genérico reutilizable, variante danger
- `index.js` — barrel export

**src/pages/Insumos.jsx**
- Reducido a orquestador puro (~130 líneas vs 1,342 anteriores)
- Coordina useInsumos + useInsumoForm + 4 componentes visuales
- fetchHistorialInsumo local (consulta de solo lectura, no justifica hook)

**Backend — Supabase**
- DROP política ALL "gerente fantasma" en insumos (bloqueaba UPDATEs)
- RPC `dar_de_baja_insumo(UUID)` con SECURITY DEFINER — reemplaza
  UPDATE directo al cliente, activa trigger de auditoría correctamente

---

### 2. Decisiones Arquitectónicas Tomadas
- **RPC para soft-delete sobre UPDATE directo:** La política RLS de UPDATE
  en insumos bloqueaba el cliente. SECURITY DEFINER ejecuta con privilegios
  elevados sin exponer la tabla directamente. Patrón consistente con el
  resto de escrituras del sistema.
- **fetchHistorialInsumo en el orquestador, no en un hook:** Es una
  consulta de solo lectura que alimenta un estado local efímero. Extraerlo
  a un hook habría sido over-engineering sin beneficio real.
- **ModalConfirmacion en shared/:** DT-05 también afecta Recetas.jsx
  (window.confirm en soft-delete). Al ponerlo en shared queda disponible
  sin duplicación.
- **useInsumoForm separado de useInsumos:** Mantiene la regla de 100 líneas
  por hook y separa claramente las responsabilidades: datos vs formulario.

---

### 3. Bugs Conocidos / Deuda Técnica
- **DT-05 — PARCIALMENTE CERRADO:** window.confirm eliminado en Insumos.
  Queda pendiente en Recetas.jsx (handleEliminar usa window.confirm).
  Aplicar ModalConfirmacion durante la refactorización de features/recetario/.
- **DT-06** — InsumosPanel.jsx con datos mock hardcodeados y paleta
  inconsistente. Evaluar mantener, migrar o eliminar.
- **Insumos.jsx y Recetas.jsx** — siguen usando hex literales en lugar
  de var(--morae-*). Migrar en próxima sesión de polish visual.
- **src/hooks/useAuth.js y useInactividad.js** — re-exports de
  compatibilidad. Eliminar cuando todos los imports apunten a
  @/features/auth directamente.
- **Política SELECT doble en insumos** — el CSV muestra dos políticas
  SELECT activas: INSUMOS_SELECT_POLICY (activo=true) y "Permitir lectura
  general" (true sin filtro). La segunda anula el soft-delete a nivel de
  lectura. Pendiente de DROP en próxima sesión de backend.

---

### 4. Próximo Paso Sugerido (Next Action)
Dos candidatos según el roadmap:

**Opción A — DT-06 + features/recetario/:**
Aplicar el mismo patrón de modularización a Recetas.jsx (también monolítico).
Cerrar DT-05 reemplazando window.confirm. Evaluar InsumosPanel.jsx.
Iniciar con `/FRONTEND` y traer Recetas.jsx actualizado.

**Opción B — Backend M05 Producción y Lotes:**
Diseñar el esquema relacional de lotes, triggers de merma y bloqueo
transaccional. Iniciar con `/BACKEND`.

Mi recomendación: **Opción A primero** — mantiene el momentum de la
refactorización y cierra la deuda técnica antes de abrir un módulo nuevo.