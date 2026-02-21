import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterClientsTableNullLogoURL1771693154463 implements MigrationInterface {
    name = 'AlterClientsTableNullLogoURL1771693154463'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "clients" ALTER COLUMN "client_logo_url" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "clients" ALTER COLUMN "client_logo_url" SET NOT NULL`);
    }

}
