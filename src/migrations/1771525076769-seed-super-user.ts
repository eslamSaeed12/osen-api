import { MigrationInterface, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcrypt';

export class SeedSuperuser1771525076769 implements MigrationInterface {
  name = 'SeedSuperuser1771525076768';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const email = process.env.SUPER_ADMIN_EMAIL || 'admin@osen.com';
    const plainPassword = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!';
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    const permissions = [
      'manage_admins',
      'manage_products',
      'manage_variants',
      'manage_categories',
      'manage_clients',
    ].join(',');

    await queryRunner.query(
      `
      INSERT INTO "admins" ("email", "password", "role", "permissions")
      VALUES ($1, $2, 'super_admin', $3)
      ON CONFLICT ("email") DO NOTHING
    `,
      [email, hashedPassword, permissions],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const email = process.env.SUPER_ADMIN_EMAIL || 'admin@osen.com';
    await queryRunner.query(`DELETE FROM "admins" WHERE "email" = $1`, [
      email,
    ]);
  }
}
