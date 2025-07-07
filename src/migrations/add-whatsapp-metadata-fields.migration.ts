import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddWhatsappMetadataFields1704567890123 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Agregar campo message_type si no existe
    await queryRunner.query(`
      ALTER TABLE whatsapp_messages 
      ADD COLUMN IF NOT EXISTS message_type VARCHAR(50)
    `);

    // Agregar campo metadata si no existe
    await queryRunner.query(`
      ALTER TABLE whatsapp_messages 
      ADD COLUMN IF NOT EXISTS metadata JSONB
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE whatsapp_messages 
      DROP COLUMN IF EXISTS metadata
    `);

    await queryRunner.query(`
      ALTER TABLE whatsapp_messages 
      DROP COLUMN IF EXISTS message_type
    `);
  }
}
