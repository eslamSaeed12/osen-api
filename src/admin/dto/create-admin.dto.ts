import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { AdminRole } from '../admin-role.enum';
import { AdminPermission } from '../admin-permission.enum';

export class CreateAdminDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  password: string;

  @IsEnum(AdminRole)
  role: AdminRole;

  @IsOptional()
  @IsEnum(AdminPermission, { each: true })
  permissions?: AdminPermission[];
}
