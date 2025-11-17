import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';

import { UserEntity } from '../users/entities/user.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryEntity } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
  ) {}

  async create(
    createCategoryDto: CreateCategoryDto,
    user: UserEntity,
  ): Promise<CategoryEntity> {
    const normalizedName = createCategoryDto.name.trim();
    const existing = await this.categoryRepository.findOne({
      where: { name: ILike(normalizedName), user: { uuid: user.uuid } },
    });

    if (existing) {
      throw new ConflictException(
        `Category "${normalizedName}" already exists.`,
      );
    }

    const category = this.categoryRepository.create({
      ...createCategoryDto,
      name: normalizedName,
      user,
    });

    return this.categoryRepository.save(category);
  }

  findAll(user: UserEntity): Promise<CategoryEntity[]> {
    return this.categoryRepository.find({
      where: { user: { uuid: user.uuid } },
      order: { name: 'ASC' },
    });
  }

  async findOne(uuid: string, user: UserEntity): Promise<CategoryEntity> {
    const category = await this.categoryRepository.findOne({
      where: { uuid, user: { uuid: user.uuid } },
    });

    if (!category) {
      throw new NotFoundException(`Category with uuid "${uuid}" not found`);
    }

    return category;
  }

  async update(
    uuid: string,
    updateCategoryDto: UpdateCategoryDto,
    user: UserEntity,
  ): Promise<CategoryEntity> {
    const category = await this.findOne(uuid, user);
    const next = this.categoryRepository.merge(category, {
      ...updateCategoryDto,
      name: updateCategoryDto.name?.trim() ?? category.name,
    });

    return this.categoryRepository.save(next);
  }

  async remove(uuid: string, user: UserEntity): Promise<void> {
    const category = await this.findOne(uuid, user);
    await this.categoryRepository.delete({ uuid });
  }
}

