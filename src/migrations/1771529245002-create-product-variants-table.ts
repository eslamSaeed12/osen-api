import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProductVariantsTable1771529245002 implements MigrationInterface {
    name = 'CreateProductVariantsTable1771529245002'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "product_variants" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "size" character varying, "unit" character varying, "variant_image_url" character varying, "product_id" integer NOT NULL, CONSTRAINT "PK_22028bf534a57c1c7c6f1807b94" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "product_variants" ADD CONSTRAINT "FK_4d0d56b7e3a6e9e8a7b6c5d4e3f" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product_variants" DROP CONSTRAINT "FK_4d0d56b7e3a6e9e8a7b6c5d4e3f"`);
        await queryRunner.query(`DROP TABLE "product_variants"`);
    }

}