import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class UpdateFinanceCompaniesTable1754177302755 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Verificar si las columnas existen antes de agregarlas
    const table = await queryRunner.getTable('finance_companies');
    
    if (!table) {
      throw new Error('Tabla finance_companies no existe');
    }

    // Agregar contact_person si no existe
    if (!table.findColumnByName('contact_person')) {
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'contact_person',
          type: 'varchar',
          length: '255',
          isNullable: true,
        }),
      );
    }

    // Agregar booth_location si no existe
    if (!table.findColumnByName('booth_location')) {
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'booth_location',
          type: 'varchar',
          length: '100',
          isNullable: true,
        }),
      );
    }

    // Verificar si base_interest_rate existe, si no existe pero existe interest_rate, renombrar
    const baseInterestRateColumn = table.findColumnByName('base_interest_rate');
    const interestRateColumn = table.findColumnByName('interest_rate');

    if (!baseInterestRateColumn && interestRateColumn) {
      // Renombrar interest_rate a base_interest_rate
      await queryRunner.renameColumn('finance_companies', 'interest_rate', 'base_interest_rate');
    } else if (!baseInterestRateColumn && !interestRateColumn) {
      // Si ninguna existe, crear base_interest_rate
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'base_interest_rate',
          type: 'decimal',
          precision: 5,
          scale: 2,
          isNullable: false,
          default: '12.00',
        }),
      );
    }

    // Agregar min_finance_amount si no existe
    if (!table.findColumnByName('min_finance_amount')) {
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'min_finance_amount',
          type: 'decimal',
          precision: 12,
          scale: 2,
          isNullable: true,
          default: '50000.00',
        }),
      );
    }

    // Agregar max_finance_amount si no existe
    if (!table.findColumnByName('max_finance_amount')) {
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'max_finance_amount',
          type: 'decimal',
          precision: 12,
          scale: 2,
          isNullable: true,
          default: '5000000.00',
        }),
      );
    }

    // Agregar min_finance_months si no existe
    if (!table.findColumnByName('min_finance_months')) {
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'min_finance_months',
          type: 'int',
          isNullable: true,
          default: '12',
        }),
      );
    }

    // Verificar si max_finance_months existe
    if (!table.findColumnByName('max_finance_months')) {
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'max_finance_months',
          type: 'int',
          isNullable: true,
          default: '84',
        }),
      );
    }

    // Agregar approval_rate si no existe
    if (!table.findColumnByName('approval_rate')) {
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'approval_rate',
          type: 'decimal',
          precision: 5,
          scale: 2,
          isNullable: true,
        }),
      );
    }

    // Agregar avg_response_time_hours si no existe
    if (!table.findColumnByName('avg_response_time_hours')) {
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'avg_response_time_hours',
          type: 'int',
          isNullable: true,
        }),
      );
    }

    // Agregar is_active si no existe
    if (!table.findColumnByName('is_active')) {
      await queryRunner.addColumn(
        'finance_companies',
        new TableColumn({
          name: 'is_active',
          type: 'boolean',
          default: true,
        }),
      );
    }

    console.log('✅ Migración UpdateFinanceCompaniesTable completada exitosamente');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('finance_companies');
    
    if (!table) {
      return;
    }

    // Eliminar columnas agregadas (en orden inverso)
    const columnsToRemove = [
      'is_active',
      'avg_response_time_hours',
      'approval_rate',
      'min_finance_months',
      'max_finance_amount',
      'min_finance_amount',
      'booth_location',
      'contact_person',
    ];

    for (const columnName of columnsToRemove) {
      if (table.findColumnByName(columnName)) {
        await queryRunner.dropColumn('finance_companies', columnName);
      }
    }

    // Si base_interest_rate existe, renombrar de vuelta a interest_rate
    if (table.findColumnByName('base_interest_rate')) {
      await queryRunner.renameColumn('finance_companies', 'base_interest_rate', 'interest_rate');
    }

    console.log('✅ Rollback UpdateFinanceCompaniesTable completado exitosamente');
  }
}
