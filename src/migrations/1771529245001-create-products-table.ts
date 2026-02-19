import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProductsTable1771529245001 implements MigrationInterface {
    name = 'CreateProductsTable1771529245001'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "products" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "product_ar_name" character varying NOT NULL, "product_en_name" character varying NOT NULL, "description" character varying, "image_url" character varying, "category_id" integer NOT NULL, CONSTRAINT "PK_4c88e956195bba85977da21b8f4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_ff56834e734aa8331d263511106" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_ff56834e734aa8331d263511106"`);
        await queryRunner.query(`DROP TABLE "products"`);
    }

}