import { MigrationInterface, QueryRunner } from "typeorm";

export class AddVehiclePriceColumnSimple1753758663670 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add price column to vehicles table with default value
        await queryRunner.query(`ALTER TABLE "vehicles" ADD "price" numeric(12,2) DEFAULT 0 NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove price column from vehicles table
        await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "price"`);
    }

}
