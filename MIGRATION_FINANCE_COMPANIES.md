# Migración: UpdateFinanceCompaniesTable

**Archivo:** `1754177302755-UpdateFinanceCompaniesTable.ts`  
**Fecha:** 2 de agosto de 2025  
**Propósito:** Actualizar la tabla `finance_companies` para coincidir con la entidad FinanceCompany actualizada

## Cambios Realizados

### 1. Columnas Agregadas

- **`contact_person`** (varchar(255), nullable)
  - Persona de contacto de la financiera

- **`booth_location`** (varchar(100), nullable)
  - Ubicación del booth en la feria

- **`min_finance_amount`** (decimal(12,2), nullable, default: 50000.00)
  - Monto mínimo de financiamiento

- **`max_finance_amount`** (decimal(12,2), nullable, default: 5000000.00)
  - Monto máximo de financiamiento

- **`min_finance_months`** (int, nullable, default: 12)
  - Plazo mínimo de financiamiento en meses

- **`max_finance_months`** (int, nullable, default: 84)
  - Plazo máximo de financiamiento en meses

- **`approval_rate`** (decimal(5,2), nullable)
  - Tasa de aprobación de la financiera

- **`avg_response_time_hours`** (int, nullable)
  - Tiempo promedio de respuesta en horas

- **`is_active`** (boolean, default: true)
  - Indica si la financiera está activa

### 2. Columna Renombrada

- **`interest_rate`** → **`base_interest_rate`** (decimal(5,2))
  - Se renombra para mayor claridad semántica
  - Mantiene compatibilidad a través de getters/setters en la entidad

## Compatibilidad

La entidad FinanceCompany incluye getters/setters para mantener compatibilidad:

```typescript
get interestRate(): number {
  return this.baseInterestRate;
}

set interestRate(value: number) {
  this.baseInterestRate = value;
}
```

## Servicios Actualizados

- **FinanceCompaniesService**: Mapea `interestRate` del DTO a `baseInterestRate` de la entidad
- **PublicService**: Usa `baseInterestRate` directamente para evitar problemas de TypeScript

## Ejecución de la Migración

```bash
# Ejecutar migración
npm run migration:run

# Revertir migración (si es necesario)
npm run migration:revert
```

## Validación Post-Migración

Verificar que:
1. Todas las columnas existen en la tabla
2. Los defaults están aplicados correctamente
3. El registro de financieras funciona sin errores
4. Los cálculos de financiamiento funcionan correctamente

## Estado de la Base de Datos

Después de esta migración, la tabla `finance_companies` tendrá la siguiente estructura:

```sql
CREATE TABLE finance_companies (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now(),
  user_id uuid UNIQUE NOT NULL,
  company_name varchar(255) NOT NULL,
  rnc varchar(20) UNIQUE NOT NULL,
  contact_person varchar(255),
  booth_location varchar(100),
  base_interest_rate decimal(5,2) NOT NULL,
  min_finance_amount decimal(12,2) DEFAULT 50000.00,
  max_finance_amount decimal(12,2) DEFAULT 5000000.00,
  min_finance_months int DEFAULT 12,
  max_finance_months int DEFAULT 84,
  approval_rate decimal(5,2),
  avg_response_time_hours int,
  is_active boolean DEFAULT true
);
```
