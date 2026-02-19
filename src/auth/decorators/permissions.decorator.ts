import { SetMetadata } from '@nestjs/common';
import { AdminPermission } from '../../admin/admin-permission.enum';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: AdminPermission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
