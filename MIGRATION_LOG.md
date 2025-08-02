# Registro de Migraciones de Base de Datos

## Resumen de Migraciones Aplicadas

### 1. `1754165400000-AddPlateAndDescriptionToVehicles.ts`
**Fecha:** 2025-02-08  
**Propósito:** Agregar campos básicos faltantes a la tabla vehicles

**Cambios:**
- ✅ Agregar columna `plate` (varchar(20), nullable)
- ✅ Agregar columna `description` (text, nullable)

**Estado:** ✅ Aplicado manualmente a la base de datos

---

### 2. `1754170000000-RestructureAccidentFields.ts`
**Fecha:** 2025-02-08  
**Propósito:** Reestructurar campos de accidentes para mejor lógica de datos

**Problema Original:**
- Campo `accident_history` era boolean en DB pero se enviaba como texto
- Causaba error: "sintaxis de entrada no es válida para tipo boolean"

**Solución Implementada:**
- ✅ Renombrar `accident_history` (boolean) → `accident` (boolean)
- ✅ Agregar `accident_description` (text) para detalles del accidente
- ✅ Agregar nuevo `accident_history` (text) para compatibilidad hacia atrás

**Beneficios:**
- Separación lógica: boolean para sí/no, text para descripción
- Mejor UX: checkbox + textarea condicional
- Consultas más eficientes con campos boolean
- Compatibilidad hacia atrás mantenida

**Estado:** ✅ Aplicado manualmente a la base de datos

---

### 3. `1754175000000-UpdateVehicleFieldsConstraints.ts`
**Fecha:** 2025-02-08  
**Propósito:** Ajustar constraints y defaults de columnas

**Cambios:**
- ✅ Asegurar que `accident` tenga default `false`
- ✅ Asegurar que todas las columnas nuevas sean nullable
- ✅ Optimizar constraints de campos de texto

**Estado:** ✅ Listo para aplicar

---

## Comandos para Aplicar Migraciones

### Verificar migraciones pendientes:
```bash
npm run migration:show
```

### Ejecutar migraciones pendientes:
```bash
npm run migration:run
```

### Revertir última migración:
```bash
npm run migration:revert
```

### Generar nueva migración automática:
```bash
npm run migration:generate -- -n NombreDeLaMigracion
```

---

## Estado Actual de la Base de Datos

### Tabla `vehicles` - Columnas Relevantes:
```sql
-- Campos básicos (ya existían)
id                    | uuid                 | not null, default: uuid_generate_v4()
dealer_id             | uuid                 | not null
brand                 | varchar(100)         | not null
model                 | varchar(100)         | not null
year                  | integer              | not null
mileage               | integer              | not null

-- Campos agregados/modificados
plate                 | varchar(20)          | nullable ✅
description           | text                 | nullable ✅
accident              | boolean              | default: false ✅
accident_description  | text                 | nullable ✅
accident_history      | text                 | nullable ✅ (compatibilidad)

-- Campos de precios
original_price        | decimal(12,2)        | not null
current_price         | decimal(12,2)        | nullable
min_acceptable_price  | decimal(12,2)        | nullable
```

---

## Verificación Post-Migración

### Comandos de verificación:
```sql
-- Verificar estructura de la tabla
\d vehicles

-- Verificar campos de accidentes específicamente
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'vehicles' 
AND column_name IN ('accident', 'accident_description', 'accident_history', 'plate', 'description')
ORDER BY column_name;

-- Probar inserción de vehículo
INSERT INTO vehicles (dealer_id, brand, model, year, mileage, accident, accident_description, original_price) 
VALUES ('29cfa8cb-8f6c-4212-a485-e4a1bd14acff', 'Honda', 'Civic', 2020, 38, false, null, 1.35);
```

---

## Notas Importantes

### ⚠️ **Atención:**
- Las migraciones 1 y 2 ya fueron aplicadas manualmente
- Solo la migración 3 está pendiente de aplicar via TypeORM
- Verificar siempre el estado de la DB antes de aplicar migraciones

### 🔧 **Para Desarrollo:**
- Usar `npm run migration:run` para aplicar migraciones pendientes
- Mantener siempre respaldo de la DB antes de migraciones importantes
- Probar migraciones en entorno de desarrollo primero

### 🚀 **Para Producción:**
- Aplicar migraciones durante ventana de mantenimiento
- Verificar integridad de datos post-migración
- Tener plan de rollback listo

---

**Última actualización:** 2025-02-08  
**Estado general:** ✅ Base de datos sincronizada con entidades TypeORM
