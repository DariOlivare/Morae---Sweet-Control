# setup-audit-structure.ps1
# Ejecutar desde la raíz del proyecto (D:\sweet-control)

$root = ".\Docs"  # Cambia a ".Docs" si prefieres con punto
if (-not (Test-Path $root)) {
    New-Item -ItemType Directory -Path $root -Force
    Write-Host "Creada carpeta .Docs" -ForegroundColor Green
}

# Módulos según MATRIZ_TRACKER_V2.txt
$modulos = @{
    "MODULE_M01_AUTH"   = "Autenticación y Login"
    "MODULE_M02_NAV"    = "Shell de Navegación"
    "MODULE_M03_INSUMOS" = "Almacén de Insumos"
}

# Archivos base dentro de cada módulo
$archivosPorModulo = @(
    "FRONTEND_REPORT.md",
    "BACKEND_REPORT.md",
    "CROSS_NOTES.md",
    "IMPROVEMENT_PLAN.md"
)

# Archivos globales
$globalFiles = @(
    "ACTIVITY_LOG.md",
    "CONTEXT_SNAPSHOT.md"   # ya lo tienes, pero por si acaso
)

# Crear subcarpetas y archivos por módulo
foreach ($folder in $modulos.Keys) {
    $folderPath = Join-Path $root $folder
    if (-not (Test-Path $folderPath)) {
        New-Item -ItemType Directory -Path $folderPath -Force | Out-Null
        Write-Host "Creada carpeta $folder" -ForegroundColor Cyan
    }
    foreach ($file in $archivosPorModulo) {
        $filePath = Join-Path $folderPath $file
        if (-not (Test-Path $filePath)) {
            # Contenido inicial según tipo de archivo
            switch ($file) {
                "CROSS_NOTES.md" {
                    $content = @"
# NECESIDADES CRUZADAS - $($modulos[$folder])

## NEEDS_BACKEND (desde frontend)
- [ ] _Pendiente_

## NEEDS_FRONTEND (desde backend)
- [ ] _Pendiente_

## RESUELTAS
- (ninguna)
"@
                }
                "FRONTEND_REPORT.md" {
                    $content = "# INFORME DE AUDITORÍA FRONTEND - $($modulos[$folder])`n`n*Pendiente de ejecutar auditoría.*"
                }
                "BACKEND_REPORT.md" {
                    $content = "# INFORME DE AUDITORÍA BACKEND - $($modulos[$folder])`n`n*Pendiente de ejecutar auditoría.*"
                }
                "IMPROVEMENT_PLAN.md" {
                    $content = "# PLAN DE MEJORA - $($modulos[$folder])`n`n*Pendiente de generar después de auditorías.*"
                }
                default { $content = "" }
            }
            Set-Content -Path $filePath -Value $content -Encoding utf8
            Write-Host "  Creado $file" -ForegroundColor Gray
        }
    }
}

# Archivos globales
foreach ($file in $globalFiles) {
    $filePath = Join-Path $root $file
    if (-not (Test-Path $filePath)) {
        if ($file -eq "ACTIVITY_LOG.md") {
            $content = @"
# ACTIVITY LOG - SWEET CONTROL
| Fecha | Módulo | Rol | Acción | Resultado |
|-------|--------|-----|--------|-----------|
| $(Get-Date -Format "yyyy-MM-dd") | - | - | Inicialización de estructura | Estructura de auditoría creada |
"@
        } else {
            $content = "# CONTEXT SNAPSHOT`n`n*Actualizar manualmente según avance.*"
        }
        Set-Content -Path $filePath -Value $content -Encoding utf8
        Write-Host "Creado archivo global $file" -ForegroundColor Yellow
    }
}

Write-Host "`nEstructura completada. Ahora puedes ejecutar los comandos de Gemini CLI." -ForegroundColor Green