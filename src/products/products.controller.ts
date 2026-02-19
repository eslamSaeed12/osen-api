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
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateProductVariantDto } from './dto/create-product-variant.dto';
import { UpdateProductVariantDto } from './dto/update-product-variant.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { AdminRole } from '../admin/admin-role.enum';
import { AdminPermission } from '../admin/admin-permission.enum';
import { StorageService } from '../storage/storage.service';
import { multerConfig } from '../clients/multer.config';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly storageService: StorageService,
  ) {}

  // Product endpoints
  @Post()
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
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
      'products/images',
      `product-${id}`,
    );
    return this.productsService.update(id, {}, imageUrl);
  }

  @Get()
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  findAll(@Query() pagination: PaginationDto) {
    return this.productsService.findAll(pagination);
  }

  @Get(':id')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }

  // Product Variant endpoints
  @Post(':productId/variants')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  createVariant(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() createProductVariantDto: CreateProductVariantDto,
  ) {
    return this.productsService.createVariant({
      ...createProductVariantDto,
      product_id: productId,
    });
  }

  @Get(':productId/variants')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  findVariantsByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.productsService.findVariantsByProduct(productId);
  }

  @Get('variants/:variantId')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  findVariant(@Param('variantId', ParseIntPipe) variantId: number) {
    return this.productsService.findVariant(variantId);
  }

  @Patch('variants/:variantId')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  updateVariant(
    @Param('variantId', ParseIntPipe) variantId: number,
    @Body() updateProductVariantDto: UpdateProductVariantDto,
  ) {
    return this.productsService.updateVariant(variantId, updateProductVariantDto);
  }

  @Delete('variants/:variantId')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  removeVariant(@Param('variantId', ParseIntPipe) variantId: number) {
    return this.productsService.removeVariant(variantId);
  }

  @Post('variants/:variantId/image')
  @Roles(AdminRole.SUPER_ADMIN)
  @Permissions(AdminPermission.MANAGE_CLIENTS)
  @UseInterceptors(FileInterceptor('image', multerConfig))
  async uploadVariantImage(
    @Param('variantId', ParseIntPipe) variantId: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }
    const variant = await this.productsService.findVariant(variantId);
    const imageUrl = await this.storageService.uploadLogo(
      file,
      'products/variants/images',
      `variant-${variantId}`,
    );

    if (variant.variant_image_url) {
      try {
        await this.storageService.deleteByUrl(variant.variant_image_url);
      } catch {
        // Ignore delete errors
      }
    }

    return this.productsService.updateVariant(variantId, {
      variant_image_url: imageUrl,
    });
  }
}