/**
 * Script para ejecutar únicamente la migración de finance_companies
 * Este script puede ejecutarse independientemente si hay problemas con las migraciones masivas
 */

import { DataSource } from 'typeorm';
import databaseConfig from '../src/config/database.config';

async function runFinanceCompaniesMigration() {
  console.log('🚀 Iniciando migración específica para finance_companies...');
  
  const dataSource = new DataSource(databaseConfig());
  
  try {
    await dataSource.initialize();
    console.log('✅ Conexión a la base de datos establecida');
    
    const queryRunner = dataSource.createQueryRunner();
    
    // Verificar si la tabla existe
    const tableExists = await queryRunner.hasTable('finance_companies');
    
    if (!tableExists) {
      console.log('❌ La tabla finance_companies no existe. Ejecute las migraciones iniciales primero.');
      return;
    }
    
    console.log('📋 Verificando estructura actual de finance_companies...');
    
    // Obtener estructura actual
    const table = await queryRunner.getTable('finance_companies');
    const existingColumns = table?.columns.map(col => col.name) || [];
    
    console.log('Columnas existentes:', existingColumns);
    
    // Lista de columnas esperadas con sus configuraciones
    const expectedColumns = [
      {
        name: 'contact_person',
        type: 'varchar',
        length: '255',
        isNullable: true,
      },
      {
        name: 'booth_location',
        type: 'varchar',
        length: '100',
        isNullable: true,
      },
      {
        name: 'min_finance_amount',
        type: 'decimal',
        precision: 12,
        scale: 2,
        isNullable: true,
        default: "'50000.00'",
      },
      {
        name: 'max_finance_amount',
        type: 'decimal',
        precision: 12,
        scale: 2,
        isNullable: true,
        default: "'5000000.00'",
      },
      {
        name: 'min_finance_months',
        type: 'int',
        isNullable: true,
        default: '12',
      },
      {
        name: 'max_finance_months',
        type: 'int',
        isNullable: true,
        default: '84',
      },
      {
        name: 'approval_rate',
        type: 'decimal',
        precision: 5,
        scale: 2,
        isNullable: true,
      },
      {
        name: 'avg_response_time_hours',
        type: 'int',
        isNullable: true,
      },
      {
        name: 'is_active',
        type: 'boolean',
        default: true,
      },
    ];
    
    // Verificar y agregar columnas faltantes
    for (const column of expectedColumns) {
      if (!existingColumns.includes(column.name)) {
        console.log(`➕ Agregando columna: ${column.name}`);
        
        let sql = `ALTER TABLE finance_companies ADD COLUMN ${column.name} ${column.type}`;
        
        if (column.length) {
          sql += `(${column.length})`;
        } else if (column.precision && column.scale) {
          sql += `(${column.precision},${column.scale})`;
        }
        
        if (!column.isNullable) {
          sql += ' NOT NULL';
        }
        
        if (column.default !== undefined) {
          sql += ` DEFAULT ${column.default}`;
        }
        
        try {
          await queryRunner.query(sql);
          console.log(`✅ Columna ${column.name} agregada exitosamente`);
        } catch (error) {
          console.log(`⚠️ Error agregando columna ${column.name}:`, error.message);
        }
      } else {
        console.log(`✓ Columna ${column.name} ya existe`);
      }
    }
    
    // Verificar si necesitamos renombrar interest_rate a base_interest_rate
    const hasInterestRate = existingColumns.includes('interest_rate');
    const hasBaseInterestRate = existingColumns.includes('base_interest_rate');
    
    if (hasInterestRate && !hasBaseInterestRate) {
      console.log('🔄 Renombrando interest_rate a base_interest_rate...');
      try {
        await queryRunner.query('ALTER TABLE finance_companies RENAME COLUMN interest_rate TO base_interest_rate');
        console.log('✅ Columna renombrada exitosamente');
      } catch (error) {
        console.log('⚠️ Error renombrando columna:', error.message);
      }
    } else if (!hasBaseInterestRate) {
      console.log('➕ Agregando columna base_interest_rate...');
      try {
        await queryRunner.query('ALTER TABLE finance_companies ADD COLUMN base_interest_rate DECIMAL(5,2) NOT NULL DEFAULT 12.00');
        console.log('✅ Columna base_interest_rate agregada exitosamente');
      } catch (error) {
        console.log('⚠️ Error agregando base_interest_rate:', error.message);
      }
    } else {
      console.log('✓ Columna base_interest_rate ya existe');
    }
    
    // Verificar estructura final
    const finalTable = await queryRunner.getTable('finance_companies');
    const finalColumns = finalTable?.columns.map(col => col.name) || [];
    
    console.log('📊 Estructura final de finance_companies:');
    console.log(finalColumns);
    
    await queryRunner.release();
    console.log('🎉 Migración de finance_companies completada exitosamente');
    
  } catch (error) {
    console.error('❌ Error durante la migración:', error);
  } finally {
    await dataSource.destroy();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  runFinanceCompaniesMigration().catch(console.error);
}

export { runFinanceCompaniesMigration };
