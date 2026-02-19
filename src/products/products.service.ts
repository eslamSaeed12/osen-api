import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from './product.entity';
import { ProductVariantEntity } from './product-variant.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateProductVariantDto } from './dto/create-product-variant.dto';
import { UpdateProductVariantDto } from './dto/update-product-variant.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
    @InjectRepository(ProductVariantEntity)
    private readonly productVariantRepository: Repository<ProductVariantEntity>,
    private readonly storageService: StorageService,
  ) {}

  async create(
    createProductDto: CreateProductDto,
  ): Promise<ProductEntity> {
    const product = this.productRepository.create({
      ...createProductDto,
      image_url: createProductDto.image_url,
    });
    return this.productRepository.save(product);
  }

  async findAll(pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.productRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['category', 'variants'],
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<ProductEntity> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category', 'variants'],
    });
    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    return product;
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
    imageUrl?: string,
  ): Promise<ProductEntity> {
    const product = await this.findOne(id);

    if (imageUrl !== undefined) {
      if (product.image_url) {
        try {
          await this.storageService.deleteByUrl(product.image_url);
        } catch {
          // Ignore delete errors (e.g. key not found)
        }
      }
      product.image_url = imageUrl;
    }

    Object.assign(product, updateProductDto);
    return this.productRepository.save(product);
  }

  async remove(id: number): Promise<void> {
    const product = await this.findOne(id);
    if (product.image_url) {
      try {
        await this.storageService.deleteByUrl(product.image_url);
      } catch {
        // Ignore delete errors
      }
    }
    // Variants will be deleted automatically due to cascade
    await this.productRepository.remove(product);
  }

  // Product Variant methods
  async createVariant(
    createProductVariantDto: CreateProductVariantDto,
  ): Promise<ProductVariantEntity> {
    const variant = this.productVariantRepository.create({
      ...createProductVariantDto,
    });
    return this.productVariantRepository.save(variant);
  }

  async findVariant(id: number): Promise<ProductVariantEntity> {
    const variant = await this.productVariantRepository.findOne({
      where: { id },
      relations: ['product'],
    });
    if (!variant) {
      throw new NotFoundException(`Product variant with id ${id} not found`);
    }
    return variant;
  }

  async updateVariant(
    id: number,
    updateProductVariantDto: UpdateProductVariantDto,
  ): Promise<ProductVariantEntity> {
    const variant = await this.findVariant(id);
    Object.assign(variant, updateProductVariantDto);
    return this.productVariantRepository.save(variant);
  }

  async removeVariant(id: number): Promise<void> {
    const variant = await this.findVariant(id);
    if (variant.variant_image_url) {
      try {
        await this.storageService.deleteByUrl(variant.variant_image_url);
      } catch {
        // Ignore delete errors
      }
    }
    await this.productVariantRepository.remove(variant);
  }

  async findVariantsByProduct(productId: number): Promise<ProductVariantEntity[]> {
    return this.productVariantRepository.find({
      where: { product_id: productId },
      order: { createdAt: 'DESC' },
    });
  }
}