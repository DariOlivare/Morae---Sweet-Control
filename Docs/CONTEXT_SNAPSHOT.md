# SWEET CONTROL - CONTEXT SNAPSHOT (2026-06-01)

## MÓDULOS
| ID | Nombre | Estado (matriz) | Última auditoría | Correcciones críticas pendientes |
|----|--------|----------------|------------------|----------------------------------|
| M01 | Autenticación & Login | 100% OK | No auditado aún | (pendiente) |
| M02 | Shell Navegación | 100% OK | No auditado | (pendiente) |
| M03 | Almacén Insumos | 100% OK | No auditado | (pendiente) |

## CORRECCIONES CRÍTICAS DETECTADAS POR GEMINI (informe previo)
- [Backend] supabaseClient.js expone clave anon key en código (debe ir a .env)
- [Frontend] Login.jsx no tiene estado de carga ni manejo de error en tiempo real.
- [Frontend] InsumosPanel.jsx renderiza toda la tabla cada vez que se escribe en el buscador (falta useMemo).
- [Backend] No hay políticas RLS para la tabla 'insumos' en Supabase.

## REGLAS DE COMUNICACIÓN CRUZADA
- Si el frontend necesita un nuevo endpoint o cambio en la estructura de datos, se registrará en `CROSS_NOTES.md` del módulo con etiqueta `[NEEDS_BACKEND]`.
- Si el backend necesita que el frontend modifique la forma de enviar datos o manejar respuestas, se registrará con `[NEEDS_FRONTEND]`.
- Después de resolver una necesidad, se tachará o marcará como `[RESUELTO]`.