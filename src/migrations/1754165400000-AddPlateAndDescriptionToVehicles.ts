import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPlateAndDescriptionToVehicles1754165400000 implements MigrationInterface {
    name = 'AddPlateAndDescriptionToVehicles1754165400000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Agregar columna plate si no existe
        const hasPlateColumn = await queryRunner.hasColumn("vehicles", "plate");
        if (!hasPlateColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" ADD COLUMN "plate" varchar(20)`);
        }

        // Agregar columna description si no existe
        const hasDescriptionColumn = await queryRunner.hasColumn("vehicles", "description");
        if (!hasDescriptionColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" ADD COLUMN "description" text`);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Eliminar columnas en orden inverso
        const hasDescriptionColumn = await queryRunner.hasColumn("vehicles", "description");
        if (hasDescriptionColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "description"`);
        }

        const hasPlateColumn = await queryRunner.hasColumn("vehicles", "plate");
        if (hasPlateColumn) {
            await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "plate"`);
        }
    }
}
