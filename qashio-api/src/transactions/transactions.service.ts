import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CategoriesService } from '../categories/categories.service';
import { CategoryEntity } from '../categories/entities/category.entity';
import { UserEntity } from '../users/entities/user.entity';
import { TransactionEventsService } from '../events/transaction-events.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { TransactionEntity } from './entities/transaction.entity';
import { TransactionType } from './transaction-type.enum';

export interface TransactionsListResponse {
  data: TransactionEntity[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class TransactionsService {
  private readonly sortableColumns = new Set<keyof TransactionEntity>([
    'date',
    'amount',
    'createdAt',
  ]);

  constructor(
    @InjectRepository(TransactionEntity)
    private readonly transactionRepository: Repository<TransactionEntity>,
    private readonly categoriesService: CategoriesService,
    private readonly transactionEventsService: TransactionEventsService,
  ) {}

  async create(
    createTransactionDto: CreateTransactionDto,
    user: UserEntity,
  ): Promise<TransactionEntity> {
    const category = await this.ensureCategory(createTransactionDto.categoryId, user);
    
    // Validate that category type matches transaction type
    const expectedCategoryType = 
      createTransactionDto.type === TransactionType.EXPENSE ? 'expense' : 'income';
    if (category.type !== expectedCategoryType) {
      throw new BadRequestException(
        `Category type "${category.type}" does not match transaction type "${createTransactionDto.type}".`,
      );
    }

    const transaction = this.transactionRepository.create({
      ...createTransactionDto,
      date: new Date(createTransactionDto.date),
      category,
      user,
    });

    const saved = await this.transactionRepository.save(transaction);
    await this.transactionEventsService.emitTransactionUpserted('created', saved);
    return saved;
  }

  async findAll(query: TransactionQueryDto, user: UserEntity): Promise<TransactionsListResponse> {
    const { page = 1, limit = 10, sortBy = 'date', sortOrder = 'desc' } = query;
    const qb = this.transactionRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.category', 'category')
      .where('transaction.user_id = :userId', { userId: user.uuid });

    if (query.categoryId) {
      qb.andWhere('transaction.category_id = :categoryId', {
        categoryId: query.categoryId,
      });
    }

    if (query.type) {
      qb.andWhere('transaction.type = :type', { type: query.type });
    }

    if (query.dateFrom) {
      qb.andWhere('transaction.date >= :dateFrom', {
        dateFrom: query.dateFrom,
      });
    }

    if (query.dateTo) {
      qb.andWhere('transaction.date <= :dateTo', {
        dateTo: query.dateTo,
      });
    }

    if (query.minAmount) {
      qb.andWhere('transaction.amount >= :minAmount', {
        minAmount: query.minAmount,
      });
    }

    if (query.maxAmount) {
      qb.andWhere('transaction.amount <= :maxAmount', {
        maxAmount: query.maxAmount,
      });
    }

    if (query.search) {
      qb.andWhere(
        '(transaction.note ILIKE :search OR category.name ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    if (this.sortableColumns.has(sortBy as keyof TransactionEntity)) {
      qb.orderBy(
        `transaction.${sortBy}`,
        sortOrder.toUpperCase() as 'ASC' | 'DESC',
      );
    } else {
      qb.orderBy('transaction.date', 'DESC');
    }

    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async findOne(uuid: string, user: UserEntity): Promise<TransactionEntity> {
    const transaction = await this.transactionRepository.findOne({
      where: { uuid, user: { uuid: user.uuid } },
      relations: ['category'],
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction with uuid "${uuid}" not found`);
    }

    return transaction;
  }

  async update(
    uuid: string,
    updateTransactionDto: UpdateTransactionDto,
    user: UserEntity,
  ): Promise<TransactionEntity> {
    const transaction = await this.findOne(uuid, user);

    // Determine the transaction type (use updated value if provided, otherwise existing)
    const transactionType = updateTransactionDto.type ?? transaction.type;

    if (updateTransactionDto.categoryId) {
      const category = await this.ensureCategory(
        updateTransactionDto.categoryId,
        user,
      );
      
      // Validate that category type matches transaction type
      const expectedCategoryType = 
        transactionType === TransactionType.EXPENSE ? 'expense' : 'income';
      if (category.type !== expectedCategoryType) {
        throw new BadRequestException(
          `Category type "${category.type}" does not match transaction type "${transactionType}".`,
        );
      }
      
      transaction.category = category;
    }

    if (updateTransactionDto.date) {
      transaction.date = new Date(updateTransactionDto.date);
    }

    if (typeof updateTransactionDto.amount === 'number') {
      transaction.amount = updateTransactionDto.amount;
    }

    if (updateTransactionDto.type) {
      transaction.type = updateTransactionDto.type;
      
      // If type changed, validate category still matches
      if (transaction.category) {
        const expectedCategoryType = 
          updateTransactionDto.type === TransactionType.EXPENSE ? 'expense' : 'income';
        if (transaction.category.type !== expectedCategoryType) {
          throw new BadRequestException(
            `Category type "${transaction.category.type}" does not match transaction type "${updateTransactionDto.type}".`,
          );
        }
      }
    }

    if (updateTransactionDto.note !== undefined) {
      transaction.note = updateTransactionDto.note;
    }

    const saved = await this.transactionRepository.save(transaction);
    await this.transactionEventsService.emitTransactionUpserted('updated', saved);
    return saved;
  }

  async remove(uuid: string, user: UserEntity): Promise<void> {
    const transaction = await this.findOne(uuid, user);
    await this.transactionRepository.delete({ uuid });
    await this.transactionEventsService.emitTransactionDeleted(transaction);
  }

  private async ensureCategory(categoryId: string, user: UserEntity): Promise<CategoryEntity> {
    return this.categoriesService.findOne(categoryId, user);
  }

}

