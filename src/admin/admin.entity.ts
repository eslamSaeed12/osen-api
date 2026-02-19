import { Column, Entity } from "typeorm";
import { BaseEntity } from "src/common/entities/base.entity";
import { AdminRole } from "./admin-role.enum";
import { AdminPermission } from "./admin-permission.enum";

@Entity('admins')
export class Admin extends BaseEntity {

  @Column({unique: true})
  email: string;

  @Column()
  password: string;

  @Column({type: 'enum', enum: AdminRole})
  role: AdminRole;

  @Column({type: 'simple-array'})
  permissions: AdminPermission[];
}