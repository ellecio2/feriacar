# API de Vehículos - Actualización de Campos de Accidentes ✅

## Cambios Implementados

### ✅ **Reestructuración de Campos de Accidentes:**

**Antes:**
- `accidentHistory`: text (problemático - texto en campo boolean)

**Ahora:**
- `accident`: boolean (¿tuvo accidentes? true/false)
- `accidentDescription`: text (descripción detallada del accidente)
- `accidentHistory`: text (mantenido para compatibilidad hacia atrás)

### ✅ **Beneficios de la Nueva Estructura:**

1. **Lógica Mejorada:** Separación clara entre "¿tuvo accidentes?" y "descripción del accidente"
2. **Mejor UX:** El frontend puede mostrar un checkbox para accident y un textarea para la descripción
3. **Consultas Eficientes:** Filtrar por vehicles con/sin accidentes es más rápido con un boolean
4. **Compatibilidad:** Se mantiene `accidentHistory` para no romper integraciones existentes

## Endpoint: POST /vehicles

### URL
```
http://localhost:3321/vehicles
```

### Ejemplos de Payload

#### Opción 1: Usando los Nuevos Campos (Recomendado)
```json
{
  "brand": "Honda",
  "model": "Civic",
  "year": 2020,
  "mileage": 38,
  "condition": "nuevo",
  "originalPrice": 1.35,
  "color": "Gris",
  "fuelType": "gasolina",
  "transmission": "manual",
  "engine": "1.8L 4 cilindros",
  "description": "Vehículo en excelente estado",
  "accident": false,
  "accidentDescription": null,
  "currentPrice": 1.15,
  "minAcceptablePrice": 1.05,
  "status": "disponible"
}
```

#### Opción 2: Vehículo CON Accidentes
```json
{
  "brand": "Honda",
  "model": "Civic",
  "year": 2020,
  "mileage": 38,
  "condition": "bueno",
  "originalPrice": 1.35,
  "color": "Gris",
  "fuelType": "gasolina",
  "transmission": "manual",
  "engine": "1.8L 4 cilindros",
  "description": "Vehículo reparado profesionalmente",
  "accident": true,
  "accidentDescription": "Accidente menor en el guardafango delantero izquierdo. Reparado en taller autorizado Honda. No afectó motor ni chasis.",
  "currentPrice": 1.05,
  "minAcceptablePrice": 0.95,
  "status": "disponible"
}
```

#### Opción 3: Compatibilidad Hacia Atrás
```json
{
  "brand": "Honda",
  "model": "Civic",
  "year": 2020,
  "mileage": 38,
  "condition": "nuevo",
  "originalPrice": 1.35,
  "color": "Gris",
  "fuelType": "gasolina",
  "transmission": "manual",
  "engine": "1.8L 4 cilindros",
  "description": "Vehículo sin problemas",
  "accidentHistory": "Sin accidentes previos",
  "currentPrice": 1.15,
  "minAcceptablePrice": 1.05,
  "status": "disponible"
}
```

### Validaciones para Campos de Accidentes

#### Campo `accident` (boolean)
- **Tipo:** Boolean
- **Requerido:** No (opcional)
- **Default:** `false`
- **Valores válidos:** `true`, `false`
- **Transformación automática:** Acepta strings como "true", "sí", "si" → `true`

#### Campo `accidentDescription` (text)
- **Tipo:** String/Text
- **Requerido:** No (opcional)
- **Validación:** String válido
- **Recomendación:** Usar solo cuando `accident: true`

#### Campo `accidentHistory` (text - compatibilidad)
- **Tipo:** String/Text
- **Requerido:** No (opcional)
- **Propósito:** Mantener compatibilidad con versiones anteriores

### Respuesta Exitosa (201 Created)

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "dealerId": "789e4567-e89b-12d3-a456-426614174000",
  "brand": "Honda",
  "model": "Civic",
  "year": 2020,
  "mileage": 38,
  "condition": "nuevo",
  "color": "Gris",
  "fuelType": "gasolina",
  "transmission": "manual",
  "engine": "1.8L 4 cilindros",
  "description": "Vehículo en excelente estado",
  "accident": false,
  "accidentDescription": null,
  "accidentHistory": null,
  "previousOwners": null,
  "originalPrice": 1.35,
  "currentPrice": 1.15,
  "minAcceptablePrice": 1.05,
  "status": "disponible",
  "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANS...",
  "createdAt": "2025-02-08T21:56:39.000Z",
  "updatedAt": "2025-02-08T21:56:39.000Z"
}
```

## Estructura de Base de Datos

### Tabla `vehicles` - Columnas de Accidentes:
```sql
accident             | boolean  | default: false
accident_description | text     | nullable
accident_history     | text     | nullable (compatibilidad)
```

## Recomendaciones para el Frontend

### 1. Interfaz de Usuario Mejorada:
```html
<!-- Checkbox para indicar si tuvo accidentes -->
<input type="checkbox" name="accident" id="accident">
<label for="accident">¿El vehículo ha tenido accidentes?</label>

<!-- Textarea que aparece solo si accident = true -->
<div id="accidentDetails" style="display: none;">
  <label for="accidentDescription">Descripción del accidente:</label>
  <textarea name="accidentDescription" id="accidentDescription" 
            placeholder="Describe el tipo de accidente, daños y reparaciones realizadas..."></textarea>
</div>
```

### 2. Lógica JavaScript:
```javascript
document.getElementById('accident').addEventListener('change', function() {
  const accidentDetails = document.getElementById('accidentDetails');
  if (this.checked) {
    accidentDetails.style.display = 'block';
  } else {
    accidentDetails.style.display = 'none';
    document.getElementById('accidentDescription').value = '';
  }
});
```

### 3. Consultas Eficientes:
```javascript
// Buscar solo vehículos sin accidentes
GET /vehicles?accident=false

// Buscar vehículos con accidentes y descripción
GET /vehicles?accident=true&hasDescription=true
```

## Estado del Sistema

### ✅ **Base de Datos:**
- Columna `accident` (boolean) ✅
- Columna `accident_description` (text) ✅  
- Columna `accident_history` (text) ✅ - compatibilidad

### ✅ **Backend:**
- Entidad Vehicle actualizada ✅
- DTO con validaciones apropiadas ✅
- Service con mapeo de campos ✅
- Transformaciones automáticas ✅

### ✅ **Servidor:**
- Funcionando en http://localhost:3321 ✅
- Documentación Swagger actualizada ✅
- Compilación exitosa ✅

## Testing

### Ejemplo con curl - Vehículo SIN accidentes:
```bash
curl -X POST http://localhost:3321/vehicles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "brand": "Honda",
    "model": "Civic",
    "year": 2020,
    "mileage": 38,
    "accident": false,
    "fuelType": "gasolina",
    "currentPrice": 1.15
  }'
```

### Ejemplo con curl - Vehículo CON accidentes:
```bash
curl -X POST http://localhost:3321/vehicles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "brand": "Honda",
    "model": "Civic", 
    "year": 2020,
    "mileage": 38,
    "accident": true,
    "accidentDescription": "Golpe menor en puerta trasera, reparado profesionalmente",
    "fuelType": "gasolina",
    "currentPrice": 1.05
  }'
```

---

## ✅ **Resumen de la Solución:**

1. **Problema Original:** Campo `accident_history` era boolean en DB pero se enviaba texto
2. **Solución Implementada:** 
   - `accident`: boolean para indicar si/no
   - `accidentDescription`: text para detalles
   - `accidentHistory`: text para compatibilidad
3. **Beneficios:** Estructura lógica, mejor UX, consultas eficientes
4. **Estado:** ✅ Implementado y funcionando correctamente

El error original ha sido completamente resuelto con una solución más robusta y escalable. 🎉
