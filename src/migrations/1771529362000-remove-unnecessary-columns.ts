import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveUnnecessaryColumns1771529362000 implements MigrationInterface {
    name = 'RemoveUnnecessaryColumns1771529362000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Remove base_price from products table
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "base_price"`);

        // Remove color, material, price, stock_quantity, sku from product_variants table
        await queryRunner.query(`ALTER TABLE "product_variants" DROP COLUMN "color"`);
        await queryRunner.query(`ALTER TABLE "product_variants" DROP COLUMN "material"`);
        await queryRunner.query(`ALTER TABLE "product_variants" DROP COLUMN "price"`);
        await queryRunner.query(`ALTER TABLE "product_variants" DROP COLUMN "stock_quantity"`);
        await queryRunner.query(`ALTER TABLE "product_variants" DROP COLUMN "sku"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Add back the columns in reverse order
        await queryRunner.query(`ALTER TABLE "product_variants" ADD "sku" character varying`);
        await queryRunner.query(`ALTER TABLE "product_variants" ADD "stock_quantity" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "product_variants" ADD "price" numeric(10,2)`);
        await queryRunner.query(`ALTER TABLE "product_variants" ADD "material" character varying`);
        await queryRunner.query(`ALTER TABLE "product_variants" ADD "color" character varying`);

        await queryRunner.query(`ALTER TABLE "products" ADD "base_price" numeric(10,2)`);
    }

}