MÓDULOS COMPLETADOS:
- M01: Autenticación & Login — auditado y seguro
- M02: Shell de Navegación — sidebar colapsable, roles RBAC
- M03: Almacén de Insumos — CRUD, alertas 30d, historial, anti-typos
- M04: Recetario Maestro — wizard 4 etapas, simulador, margen de ganancia

ARQUITECTURA:
- Migración a estructura feature-based (features/auth, almacen, recetario)
- Sistema de notificaciones Toast con Portal
- ModalConfirmacion genérico reutilizable
- Tokens CSS Morae centralizados

SEGURIDAD:
- RLS activo en 6 tablas
- RPCs con SECURITY DEFINER + check de rol interno
- Race condition TOKEN_REFRESHED corregida
- Soft-delete invisible en lecturas

DEUDA TÉCNICA CERRADA:
- DT-04: Insumos.jsx modularizado (1342 → 130 líneas)
- DT-05: window.confirm eliminado
- DT-06: InsumosPanel.jsx eliminado
- DT-07: Políticas SELECT fantasma eliminadas
- DT-08: M04 wizard completado
- DT-09: Re-exports obsoletos src/hooks/ eliminados
- DT-11: Google Fonts + display=swap
- BK-01: recetasService migrado sessionStorage → localStorage

BACKEND:
- simular_escala_receta creada
- actualizar_metadatos_receta creada
- dar_de_baja_insumo creada
- Vocabulario de roles unificado: admin/operador/visor"