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
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { AdminRole } from '../admin/admin-role.enum';
import { AdminPermission } from '../admin/admin-permission.enum';
import { StorageService } from '../storage/storage.service';
import { multerConfig } from '../clients/multer.config';

@Controller('categories')
export class CategoryController {
  constructor(
    private readonly categoryService: CategoryService,
    private readonly storageService: StorageService,
  ) {}

  @Post()
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @Post(':id/image')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  @UseInterceptors(FileInterceptor('image', multerConfig))
  async uploadImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }
    const imageUrl = await this.storageService.uploadLogo(
      file,
      'categories/images',
      `category-${id}`,
    );
    return this.categoryService.update(id, {}, imageUrl);
  }

  @Get()
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  findAll(@Query() pagination: PaginationDto) {
    return this.categoryService.findAll(pagination);
  }

  @Get(':id')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.findOne(id);
  }

  @Patch(':id')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.update(id, updateCategoryDto);
  }

  @Delete(':id')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.remove(id);
  }
}