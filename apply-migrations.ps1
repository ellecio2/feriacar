# Script para aplicar migraciones de base de datos en PowerShell
# Uso: .\apply-migrations.ps1

Write-Host "🔧 Aplicando migraciones de base de datos..." -ForegroundColor Cyan

# Verificar que estamos en el directorio correcto
if (!(Test-Path "package.json")) {
    Write-Host "❌ Error: Ejecutar desde el directorio raíz del proyecto" -ForegroundColor Red
    exit 1
}

# Mostrar migraciones pendientes
Write-Host "📋 Verificando migraciones pendientes..." -ForegroundColor Yellow
npm run migration:show

Write-Host ""
$confirm = Read-Host "¿Continuar con la aplicación de migraciones? (y/N)"

if ($confirm -eq "y" -or $confirm -eq "Y" -or $confirm -eq "yes" -or $confirm -eq "Yes") {
    Write-Host "🚀 Aplicando migraciones..." -ForegroundColor Green
    npm run migration:run
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Migraciones aplicadas exitosamente" -ForegroundColor Green
        
        Write-Host "🔍 Verificando estado post-migración..." -ForegroundColor Yellow
        Write-Host "Ejecutando consulta de verificación..." -ForegroundColor Blue
        
        # Verificar estructura de tabla vehicles
        $query = @"
        SELECT column_name, data_type, is_nullable, column_default 
        FROM information_schema.columns 
        WHERE table_name = 'vehicles' 
        AND column_name IN ('accident', 'accident_description', 'accident_history', 'plate', 'description')
        ORDER BY column_name;
"@
        
        psql -h localhost -U postgres -d feria_vehiculos -c $query
        
    } else {
        Write-Host "❌ Error al aplicar migraciones" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "⏸️ Operación cancelada por el usuario" -ForegroundColor Yellow
}
