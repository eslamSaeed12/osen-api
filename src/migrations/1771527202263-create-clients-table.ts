import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateClientsTable1771527202263 implements MigrationInterface {
    name = 'CreateClientsTable1771527202263'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "clients" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "client_ar_name" character varying NOT NULL, "client_en_name" character varying NOT NULL, "client_logo_url" character varying NOT NULL, CONSTRAINT "PK_f1ab7cf3a5714dbc6bb4e1c28a4" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "clients"`);
    }

}
