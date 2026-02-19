import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Admin } from './admin.entity';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
  ) {}

  async create(createAdminDto: CreateAdminDto): Promise<Admin> {
    const existing = await this.adminRepository.findOne({
      where: { email: createAdminDto.email },
    });
    if (existing) {
      throw new ConflictException('Admin with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(createAdminDto.password, 10);
    const admin = this.adminRepository.create({
      ...createAdminDto,
      password: hashedPassword,
      permissions: createAdminDto.permissions ?? [],
    });

    return this.adminRepository.save(admin);
  }

  async findAll(pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.adminRepository.findAndCount({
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

  async findOne(id: number): Promise<Admin> {
    const admin = await this.adminRepository.findOne({ where: { id } });
    if (!admin) {
      throw new NotFoundException(`Admin with id ${id} not found`);
    }
    return admin;
  }

  async findByEmail(email: string): Promise<Admin | null> {
    return this.adminRepository.findOne({ where: { email } });
  }

  async validatePassword(adminId: number, password: string): Promise<boolean> {
    const admin = await this.adminRepository.findOne({
      where: { id: adminId },
      select: ['id', 'password'],
    });
    if (!admin) return false;
    return bcrypt.compare(password, admin.password);
  }

  async update(
    id: number,
    updateAdminDto: UpdateAdminDto,
    options?: { requirePassword?: number },
  ): Promise<Admin> {
    if (options?.requirePassword != null) {
      const isValid = await this.validatePassword(
        options.requirePassword,
        updateAdminDto.currentPassword,
      );
      if (!isValid) {
        throw new UnauthorizedException('Invalid password');
      }
    }
    const admin = await this.findOne(id);

    if (updateAdminDto.email && updateAdminDto.email !== admin.email) {
      const existing = await this.findByEmail(updateAdminDto.email);
      if (existing) {
        throw new ConflictException('Admin with this email already exists');
      }
    }

    if (updateAdminDto.password) {
      updateAdminDto.password = await bcrypt.hash(
        updateAdminDto.password as string,
        10,
      );
    }

    const { currentPassword: _, ...updateData } = updateAdminDto;
    Object.assign(admin, updateData);
    return this.adminRepository.save(admin);
  }

  async remove(
    id: number,
    options?: { requirePassword?: number; currentPassword: string },
  ): Promise<void> {
    if (options?.requirePassword != null && options?.currentPassword) {
      const isValid = await this.validatePassword(
        options.requirePassword,
        options.currentPassword,
      );
      if (!isValid) {
        throw new UnauthorizedException('Invalid password');
      }
    }
    const admin = await this.findOne(id);
    await this.adminRepository.remove(admin);
  }
}
