import { IntersectionType, PartialType } from '@nestjs/mapped-types';
import { CreateAdminDto } from './create-admin.dto';
import { ConfirmPasswordDto } from './confirm-password.dto';

export class UpdateAdminDto extends IntersectionType(
  PartialType(CreateAdminDto),
  ConfirmPasswordDto,
) {}
