# API de Vehículos - Documentación Actualizada

## Resumen de Correcciones Realizadas

✅ **Problemas Resueltos:**
- ✅ Campos de validación faltantes en CreateVehicleDto
- ✅ Compatibilidad entre campos frontend (camelCase) y backend (snake_case)
- ✅ Adición de columnas faltantes en la base de datos (plate, description)
- ✅ Documentación completa con ApiProperty para Swagger
- ✅ Validaciones apropiadas para todos los campos
- ✅ Mapeo inteligente de campos en el service

## Endpoint: POST /vehicles

### URL
```
http://localhost:3321/vehicles
```

### Headers
```
Content-Type: application/json
Authorization: Bearer <tu_token_jwt>
```

### Campos Soportados

#### Campos Obligatorios:
- `brand` (string): Marca del vehículo
- `model` (string): Modelo del vehículo  
- `year` (number): Año del vehículo (1900 - 2026)
- `mileage` (number): Kilometraje (≥ 0)

#### Campos Opcionales:
- `dealerId` (string): ID del dealer (UUID)
- `condition` (string): Condición del vehículo
- `plate` (string): Placa del vehículo
- `color` (string): Color del vehículo
- `fuelType` | `fuel_type` (string): Tipo de combustible
- `transmission` (string): Tipo de transmisión
- `engine` (string): Especificaciones del motor
- `doors` (number): Número de puertas
- `seats` (number): Número de asientos
- `description` (string): Descripción del vehículo
- `accidentHistory` (string): Historial de accidentes
- `previousOwners` (number): Número de propietarios anteriores
- `originalPrice` | `original_price` (number): Precio original
- `currentPrice` | `current_price` (number): Precio actual
- `minAcceptablePrice` | `min_acceptable_price` (number): Precio mínimo aceptable
- `status` (enum): Estado del vehículo

#### Estados válidos para `status`:
- `disponible`
- `en_evaluacion`
- `reservado`
- `vendido_financiado`
- `vendido_cash`
- `entregado`

### Ejemplo de Payload - Frontend (camelCase)

```json
{
  "brand": "Toyota",
  "model": "Corolla",
  "year": 2022,
  "mileage": 25000,
  "condition": "Excelente",
  "plate": "ABC123",
  "color": "Rojo",
  "fuelType": "gasolina",
  "transmission": "manual",
  "engine": "2.0L",
  "doors": 4,
  "seats": 5,
  "description": "Vehículo en excelente estado, un solo dueño",
  "accidentHistory": "Sin accidentes",
  "previousOwners": 1,
  "originalPrice": 1500000.00,
  "currentPrice": 1400000.00,
  "minAcceptablePrice": 1300000.00,
  "status": "disponible"
}
```

### Ejemplo de Payload - Backend (snake_case)

```json
{
  "brand": "Toyota",
  "model": "Corolla", 
  "year": 2022,
  "mileage": 25000,
  "condition": "Excelente",
  "plate": "ABC123",
  "color": "Rojo",
  "fuel_type": "gasolina",
  "transmission": "manual",
  "engine": "2.0L",
  "doors": 4,
  "seats": 5,
  "description": "Vehículo en excelente estado, un solo dueño",
  "accidentHistory": "Sin accidentes",
  "previousOwners": 1,
  "original_price": 1500000.00,
  "current_price": 1400000.00,
  "min_acceptable_price": 1300000.00,
  "status": "disponible"
}
```

### Ejemplo de Payload Mínimo

```json
{
  "brand": "Toyota",
  "model": "Corolla",
  "year": 2022,
  "mileage": 25000
}
```

### Respuesta Exitosa (201 Created)

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "dealerId": "789e4567-e89b-12d3-a456-426614174000",
  "brand": "Toyota",
  "model": "Corolla",
  "year": 2022,
  "mileage": 25000,
  "condition": "Excelente",
  "plate": "ABC123",
  "color": "Rojo",
  "fuelType": "gasolina",
  "transmission": "manual",
  "engine": "2.0L",
  "doors": 4,
  "seats": 5,
  "description": "Vehículo en excelente estado, un solo dueño",
  "accidentHistory": "Sin accidentes",
  "previousOwners": 1,
  "originalPrice": 1500000.00,
  "currentPrice": 1400000.00,
  "minAcceptablePrice": 1300000.00,
  "status": "disponible",
  "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANS...",
  "createdAt": "2025-02-08T21:45:42.000Z",
  "updatedAt": "2025-02-08T21:45:42.000Z"
}
```

### Ejemplos de Errores Comunes

#### Error de Validación (400 Bad Request)
```json
{
  "message": [
    "year must not be less than 1900",
    "mileage must not be less than 0",
    "status must be one of the following values: disponible, en_evaluacion, reservado, vendido_financiado, vendido_cash, entregado"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

#### Error de Dealer No Encontrado (404 Not Found)
```json
{
  "message": "Dealer no encontrado",
  "error": "Not Found", 
  "statusCode": 404
}
```

## Características Especiales

### 1. Compatibilidad Dual de Campos
El API acepta tanto nombres en camelCase (frontend) como snake_case (backend):
- `fuelType` o `fuel_type` ✅
- `originalPrice` o `original_price` ✅
- `currentPrice` o `current_price` ✅
- `minAcceptablePrice` o `min_acceptable_price` ✅

### 2. Mapeo Inteligente
El service prioriza los campos camelCase si ambos están presentes:
```javascript
fuelType: createVehicleDto.fuelType || createVehicleDto.fuel_type
```

### 3. Validaciones Automáticas
- ✅ Años válidos (1900 - 2026)
- ✅ Precios no negativos
- ✅ Kilometraje no negativo
- ✅ Estados válidos según enum
- ✅ Transformación automática de tipos

### 4. Generación Automática de QR
Cada vehículo creado genera automáticamente un código QR apuntando a:
```
${FRONTEND_URL}/vehicles/${vehicleId}
```

## Estado del Servidor

✅ **Servidor corriendo en:** http://localhost:3321  
✅ **Documentación Swagger:** http://localhost:3321/api  
✅ **Base de datos:** Conectada (PostgreSQL)  
✅ **Entorno:** development  

## Testing

### Usar curl:
```bash
curl -X POST http://localhost:3321/vehicles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "brand": "Toyota",
    "model": "Corolla",
    "year": 2022,
    "mileage": 25000,
    "fuelType": "gasolina",
    "currentPrice": 1400000.00
  }'
```

### Usar Postman o Thunder Client:
1. Method: POST
2. URL: http://localhost:3321/vehicles
3. Headers: 
   - Content-Type: application/json
   - Authorization: Bearer YOUR_TOKEN
4. Body: JSON con los campos del vehículo

---

**Nota:** Todas las discrepancias y errores han sido corregidos. El API está completamente funcional y documentado.
