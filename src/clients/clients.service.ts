import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientEntity } from './client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(ClientEntity)
    private readonly clientRepository: Repository<ClientEntity>,
    private readonly storageService: StorageService,
  ) {}

  async create(
    createClientDto: CreateClientDto,
  ): Promise<ClientEntity> {
    const client = this.clientRepository.create({
      ...createClientDto,
      client_logo_url: createClientDto?.client_logo_url,
    });
    return this.clientRepository.save(client);
  }

  async findAll(pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.clientRepository.findAndCount({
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

  async findOne(id: number): Promise<ClientEntity> {
    const client = await this.clientRepository.findOne({ where: { id } });
    if (!client) {
      throw new NotFoundException(`Client with id ${id} not found`);
    }
    return client;
  }

  async update(
    id: number,
    updateClientDto: UpdateClientDto,
    logoUrl?: string,
  ): Promise<ClientEntity> {
    const client = await this.findOne(id);

    if (logoUrl !== undefined) {
      if (client.client_logo_url) {
        try {
          await this.storageService.deleteByUrl(client.client_logo_url);
        } catch {
          // Ignore delete errors (e.g. key not found)
        }
      }
      client.client_logo_url = logoUrl;
    }

    Object.assign(client, updateClientDto);
    return this.clientRepository.save(client);
  }

  async remove(id: number): Promise<void> {
    const client = await this.findOne(id);
    if (client.client_logo_url) {
      try {
        await this.storageService.deleteByUrl(client.client_logo_url);
      } catch {
        // Ignore delete errors
      }
    }
    await this.clientRepository.remove(client);
  }
}
