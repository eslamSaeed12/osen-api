import { AdminRole } from '../../admin/admin-role.enum';
import { AdminPermission } from '../../admin/admin-permission.enum';

export class AuthResponseDto {
  accessToken: string;
  admin: {
    id: number;
    email: string;
    role: AdminRole;
    permissions: AdminPermission[];
  };
}
