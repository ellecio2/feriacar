# 🚗 API de Vehículos - Documentación de Cambios

## ✅ **Problemas Resueltos**

### 1. **Validación de DTO**
- **ANTES**: El DTO rechazaba campos como `fuelType`, `originalPrice`, `currentPrice`, etc.
- **AHORA**: DTO actualizado con compatibilidad para nombres de campos del frontend

### 2. **Esquema de Base de Datos**
- **ANTES**: Faltaban columnas `plate` y `description` en la tabla `vehicles`
- **AHORA**: Columnas agregadas mediante migración manual

### 3. **Mapeo de Campos**
- **ANTES**: Error al mapear campos camelCase del frontend a snake_case de la DB
- **AHORA**: Servicio actualizado con mapeo completo de campos

## 📋 **Campos Actualizados en CreateVehicleDto**

### **Campos Requeridos**
```typescript
brand: string        // Marca del vehículo
model: string        // Modelo del vehículo  
year: number         // Año del vehículo
mileage: number      // Kilometraje
```

### **Campos Opcionales**
```typescript
// Información básica
plate?: string              // Placa del vehículo
color?: string              // Color
condition?: string          // Condición (nuevo, usado, etc.)
description?: string        // Descripción detallada

// Motor y características
fuelType?: string          // Tipo de combustible (frontend)
fuel_type?: string         // Tipo de combustible (backend)
transmission?: string       // Transmisión
engine?: string            // Motor
doors?: number             // Número de puertas
seats?: number             // Número de asientos

// Precios (compatibilidad frontend/backend)
originalPrice?: number      // Precio original (frontend)
original_price?: number     // Precio original (backend)
currentPrice?: number       // Precio actual (frontend) 
current_price?: number      // Precio actual (backend)
minAcceptablePrice?: number // Precio mínimo aceptable (frontend)
min_acceptable_price?: number // Precio mínimo aceptable (backend)

// Historial
accidentHistory?: string    // Historial de accidentes
previousOwners?: number     // Dueños anteriores

// Estado
status?: VehicleStatus     // Estado del vehículo
dealerId?: string          // ID del dealer (opcional para dealers autenticados)
```

## 🔄 **Valores de Status Permitidos**
```typescript
enum VehicleStatus {
  DISPONIBLE = 'disponible',
  EN_EVALUACION = 'en_evaluacion', 
  RESERVADO = 'reservado',
  VENDIDO_FINANCIADO = 'vendido_financiado',
  VENDIDO_CASH = 'vendido_cash',
  ENTREGADO = 'entregado'
}
```

## 📝 **Ejemplo de Payload Correcto**

```json
{
  "brand": "Honda",
  "model": "Civic", 
  "year": 2020,
  "color": "Gris",
  "fuelType": "gasolina",
  "transmission": "automática",
  "engine": "1.8L 4 cilindros",
  "doors": 5,
  "seats": 5,
  "mileage": 38500,
  "plate": "ABC123",
  "condition": "nuevo",
  "description": "Vehículo en excelente estado, único dueño",
  "accidentHistory": "",
  "previousOwners": 0,
  "originalPrice": 1350000,
  "currentPrice": 1150000, 
  "minAcceptablePrice": 1050000,
  "status": "disponible"
}
```

## 🔧 **Cambios Técnicos Implementados**

### **1. DTO (create-vehicle.dto.ts)**
- Agregados campos de compatibilidad para frontend
- Transformaciones automáticas para tipos de datos
- Validaciones opcionales para todos los campos no críticos

### **2. Entity (vehicle.entity.ts)**  
- Agregadas columnas `plate` y `description`
- Mantenida compatibilidad hacia atrás con getter/setter `price`

### **3. Service (vehicles.service.ts)**
- Lógica de mapeo mejorada entre campos frontend/backend
- Auto-asignación de `dealerId` para usuarios dealer
- Priorización de campos camelCase del frontend

### **4. Base de Datos**
- Migración aplicada para agregar columnas faltantes
- Estructura actualizada para soportar todos los campos

## 🚀 **Cómo Probar**

1. **Servidor corriendo en**: `http://localhost:3321`
2. **Documentación Swagger**: `http://localhost:3321/api`
3. **Endpoint**: `POST /vehicles`
4. **Headers**: 
   ```
   Content-Type: application/json
   Authorization: Bearer <tu_token>
   ```
5. **Body**: Usar el ejemplo de payload de arriba

## ✨ **Notas Importantes**

- ✅ El sistema ahora acepta tanto nombres camelCase como snake_case
- ✅ El `dealerId` es opcional para usuarios con rol dealer
- ✅ El `status` se convierte automáticamente a minúsculas  
- ✅ Los números en string se convierten automáticamente
- ✅ Todos los campos de precio son opcionales
- ✅ Backward compatibility mantenida con el getter/setter `price`
