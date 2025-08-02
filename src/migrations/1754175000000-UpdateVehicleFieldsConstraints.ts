import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateVehicleFieldsConstraints1754175000000 implements MigrationInterface {
    name = 'UpdateVehicleFieldsConstraints1754175000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Asegurar que todas las columnas tengan las configuraciones correctas
        
        // Verificar y ajustar la columna accident
        const hasAccidentColumn = await queryRunner.hasColumn("vehicles", "accident");
        if (hasAccidentColumn) {
            // Asegurar que tenga un default value
            await queryRunner.query(`ALTER TABLE "vehicles" ALTER COLUMN "accident" SET DEFAULT false`);
        }
        
        // Verificar y ajustar la columna plate para nullable
        const hasPlateColumn = await queryRunner.hasColumn("vehicles", "plate");
        if (hasPlateColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" ALTER COLUMN "plate" DROP NOT NULL`);
        }
        
        // Verificar y ajustar la columna description para nullable
        const hasDescriptionColumn = await queryRunner.hasColumn("vehicles", "description");
        if (hasDescriptionColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" ALTER COLUMN "description" DROP NOT NULL`);
        }
        
        // Verificar y ajustar la columna accident_description para nullable
        const hasAccidentDescriptionColumn = await queryRunner.hasColumn("vehicles", "accident_description");
        if (hasAccidentDescriptionColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" ALTER COLUMN "accident_description" DROP NOT NULL`);
        }
        
        // Verificar y ajustar la columna accident_history para nullable
        const hasAccidentHistoryColumn = await queryRunner.hasColumn("vehicles", "accident_history");
        if (hasAccidentHistoryColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" ALTER COLUMN "accident_history" DROP NOT NULL`);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // En caso de rollback, simplemente remover los defaults
        const hasAccidentColumn = await queryRunner.hasColumn("vehicles", "accident");
        if (hasAccidentColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" ALTER COLUMN "accident" DROP DEFAULT`);
        }
    }
}
