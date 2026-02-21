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
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { AdminRole } from '../admin/admin-role.enum';
import { AdminPermission } from '../admin/admin-permission.enum';
import { StorageService } from '../storage/storage.service';
import { multerConfig } from './multer.config';

@Controller('clients')
export class ClientsController {
  constructor(
    private readonly clientsService: ClientsService,
    private readonly storageService: StorageService,
  ) {}

  @Post()
  @Roles(AdminRole.SUPER_ADMIN,AdminRole.EDITOR)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  create(@Body() createClientDto: CreateClientDto) {
    return this.clientsService.create(createClientDto);
  }

  @Post(':id/logo')
  @Roles(AdminRole.SUPER_ADMIN,AdminRole.EDITOR)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  @UseInterceptors(FileInterceptor('logo', multerConfig))
  async uploadLogo(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Logo file is required');
    }
    const logoUrl = await this.storageService.uploadLogo(
      file,
      'clients/logos',
      `client-${id}`,
    );
    return this.clientsService.update(id, {}, logoUrl);
  }

  @Get()
  @Roles(AdminRole.SUPER_ADMIN,AdminRole.EDITOR)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  findAll(@Query() pagination: PaginationDto) {
    return this.clientsService.findAll(pagination);
  }

  @Get(':id')
  @Roles(AdminRole.SUPER_ADMIN,AdminRole.EDITOR)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clientsService.findOne(id);
  }

  @Patch(':id')
  @Roles(AdminRole.SUPER_ADMIN,AdminRole.EDITOR)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateClientDto: UpdateClientDto,
  ) {
    return this.clientsService.update(id, updateClientDto);
  }

  @Delete(':id')
  @Roles(AdminRole.SUPER_ADMIN,AdminRole.EDITOR)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.clientsService.remove(id);
  }
}
