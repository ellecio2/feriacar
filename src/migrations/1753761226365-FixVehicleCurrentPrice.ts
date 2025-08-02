import { MigrationInterface, QueryRunner } from "typeorm";

export class FixVehicleCurrentPrice1753761226365 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Hacer current_price nullable y establecer un valor por defecto para registros existentes
        await queryRunner.query(`ALTER TABLE "vehicles" ALTER COLUMN "current_price" DROP NOT NULL`);
        // Actualizar registros existentes que tengan current_price null para usar original_price como valor
        await queryRunner.query(`UPDATE "vehicles" SET "current_price" = "original_price" WHERE "current_price" IS NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Revertir el cambio
        await queryRunner.query(`UPDATE "vehicles" SET "current_price" = "original_price" WHERE "current_price" IS NULL`);
        await queryRunner.query(`ALTER TABLE "vehicles" ALTER COLUMN "current_price" SET NOT NULL`);
    }

}
