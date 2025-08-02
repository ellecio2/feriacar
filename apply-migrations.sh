#!/bin/bash

# Script para aplicar migraciones de base de datos
# Uso: ./apply-migrations.sh [environment]

echo "🔧 Aplicando migraciones de base de datos..."

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: Ejecutar desde el directorio raíz del proyecto"
    exit 1
fi

# Mostrar migraciones pendientes
echo "📋 Verificando migraciones pendientes..."
npm run migration:show

echo ""
read -p "¿Continuar con la aplicación de migraciones? (y/N): " confirm

if [[ $confirm == [yY] || $confirm == [yY][eE][sS] ]]; then
    echo "🚀 Aplicando migraciones..."
    npm run migration:run
    
    if [ $? -eq 0 ]; then
        echo "✅ Migraciones aplicadas exitosamente"
        
        echo "🔍 Verificando estado post-migración..."
        echo "Ejecutando consulta de verificación..."
        
        # Verificar estructura de tabla vehicles
        psql -h localhost -U postgres -d feria_vehiculos -c "
        SELECT column_name, data_type, is_nullable, column_default 
        FROM information_schema.columns 
        WHERE table_name = 'vehicles' 
        AND column_name IN ('accident', 'accident_description', 'accident_history', 'plate', 'description')
        ORDER BY column_name;"
        
    else
        echo "❌ Error al aplicar migraciones"
        exit 1
    fi
else
    echo "⏸️ Operación cancelada por el usuario"
fi
