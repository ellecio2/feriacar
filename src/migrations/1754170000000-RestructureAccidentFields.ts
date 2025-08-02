import { MigrationInterface, QueryRunner } from "typeorm";

export class RestructureAccidentFields1754170000000 implements MigrationInterface {
    name = 'RestructureAccidentFields1754170000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Verificar si accident_history existe como boolean
        const hasAccidentHistoryColumn = await queryRunner.hasColumn("vehicles", "accident_history");
        
        if (hasAccidentHistoryColumn) {
            // Renombrar accident_history existente (boolean) a accident
            await queryRunner.query(`ALTER TABLE "vehicles" RENAME COLUMN "accident_history" TO "accident"`);
        } else {
            // Si no existe, crear la columna accident como boolean
            await queryRunner.query(`ALTER TABLE "vehicles" ADD COLUMN "accident" boolean DEFAULT false`);
        }
        
        // Agregar nueva columna accident_description
        const hasAccidentDescriptionColumn = await queryRunner.hasColumn("vehicles", "accident_description");
        if (!hasAccidentDescriptionColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" ADD COLUMN "accident_description" text`);
        }
        
        // Agregar nueva columna accident_history como text para compatibilidad hacia atrás
        const hasNewAccidentHistoryColumn = await queryRunner.hasColumn("vehicles", "accident_history");
        if (!hasNewAccidentHistoryColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" ADD COLUMN "accident_history" text`);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remover las columnas agregadas
        const hasAccidentDescriptionColumn = await queryRunner.hasColumn("vehicles", "accident_description");
        if (hasAccidentDescriptionColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "accident_description"`);
        }
        
        const hasAccidentHistoryTextColumn = await queryRunner.hasColumn("vehicles", "accident_history");
        if (hasAccidentHistoryTextColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "accident_history"`);
        }
        
        // Renombrar accident de vuelta a accident_history como boolean
        const hasAccidentColumn = await queryRunner.hasColumn("vehicles", "accident");
        if (hasAccidentColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" RENAME COLUMN "accident" TO "accident_history"`);
        }
    }
}
