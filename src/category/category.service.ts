import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
    private readonly storageService: StorageService,
  ) {}

  async create(
    createCategoryDto: CreateCategoryDto,
  ): Promise<CategoryEntity> {
    const category = this.categoryRepository.create({
      ...createCategoryDto,
      image_url: createCategoryDto.image_url,
    });
    return this.categoryRepository.save(category);
  }

  async findAll(pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.categoryRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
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

  async findOne(id: number): Promise<CategoryEntity> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    return category;
  }

  async update(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
    imageUrl?: string,
  ): Promise<CategoryEntity> {
    const category = await this.findOne(id);

    if (imageUrl !== undefined) {
      if (category.image_url) {
        try {
          await this.storageService.deleteByUrl(category.image_url);
        } catch {
          // Ignore delete errors (e.g. key not found)
        }
      }
      category.image_url = imageUrl;
    }

    Object.assign(category, updateCategoryDto);
    return this.categoryRepository.save(category);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);
    if (category.image_url) {
      try {
        await this.storageService.deleteByUrl(category.image_url);
      } catch {
        // Ignore delete errors
      }
    }
    await this.categoryRepository.remove(category);
  }
}