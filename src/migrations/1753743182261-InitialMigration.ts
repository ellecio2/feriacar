import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1753743182261 implements MigrationInterface {
    name = 'InitialMigration1753743182261'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Esta es una migración inicial para sincronizar con el estado actual de la base de datos
        // La base de datos ya existe con la estructura correcta desde backup.sql
        // Los cambios en la entidad Client solo afectan los tipos TypeScript, no la estructura de la BD
        
        console.log('✅ Migración inicial aplicada - Base de datos ya está en el estado correcto');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // No hay cambios que revertir
        console.log('✅ Migración inicial revertida');
    }

}
