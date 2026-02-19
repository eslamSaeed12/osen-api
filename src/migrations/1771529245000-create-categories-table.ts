import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateCategoriesTable1771529245000 implements MigrationInterface {
    name = 'CreateCategoriesTable1771529245000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "categories" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "category_ar_name" character varying NOT NULL, "category_en_name" character varying NOT NULL, "description" character varying, "image_url" character varying, CONSTRAINT "PK_4e3d34d85c0c4f4e7f5f3e5f5f5" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "categories"`);
    }

}