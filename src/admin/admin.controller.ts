import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ConfirmPasswordDto } from './dto/confirm-password.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CurrentAdmin } from '../auth/decorators/current-admin.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { AdminRole } from './admin-role.enum';
import { AdminPermission } from './admin-permission.enum';

@Controller('admins')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post()
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_ADMINS)
  create(@Body() createAdminDto: CreateAdminDto) {
    return this.adminService.create(createAdminDto);
  }

  @Get('profile')
  getProfile(@CurrentAdmin() admin: any) {
    return this.adminService.findOne(admin.id);
  }

  @Patch('profile')
  updateProfile(
    @CurrentAdmin() admin: any,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.adminService.update(
      admin.id,
      updateProfileDto as UpdateProfileDto & { currentPassword: string },
      { requirePassword: admin.id },
    );
  }

  @Get()
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_ADMINS)
  findAll(@Query() pagination: PaginationDto) {
    return this.adminService.findAll(pagination);
  }

  @Get(':id')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_ADMINS)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.findOne(id);
  }

  @Patch(':id')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_ADMINS)
  update(
    @CurrentAdmin() admin: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAdminDto: UpdateAdminDto,
  ) {
    return this.adminService.update(id, updateAdminDto, {
      requirePassword: admin.id,
    });
  }

  @Delete(':id')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_ADMINS)
  remove(
    @CurrentAdmin() admin: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: ConfirmPasswordDto,
  ) {
    return this.adminService.remove(id, {
      requirePassword: admin.id,
      currentPassword: body.currentPassword,
    });
  }
}
