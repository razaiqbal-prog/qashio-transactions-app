import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CategoriesService } from '../categories/categories.service';
import { CategoryType } from '../categories/category-type.enum';
import { TransactionEntity } from '../transactions/entities/transaction.entity';
import { TransactionType } from '../transactions/transaction-type.enum';
import { UserEntity } from '../users/entities/user.entity';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { BudgetEntity } from './entities/budget.entity';

export interface BudgetSummary {
  budget: BudgetEntity;
  spent: number;
  remaining: number;
  utilization: number;
}

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(BudgetEntity)
    private readonly budgetRepository: Repository<BudgetEntity>,
    @InjectRepository(TransactionEntity)
    private readonly transactionRepository: Repository<TransactionEntity>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(
    createBudgetDto: CreateBudgetDto,
    user: UserEntity,
  ): Promise<BudgetEntity> {
    await this.ensureDateRange(createBudgetDto.periodStart, createBudgetDto.periodEnd);
    const category = await this.categoriesService.findOne(
      createBudgetDto.categoryId,
      user,
    );

    if (category.type !== CategoryType.EXPENSE) {
      throw new BadRequestException(
        'Budgets can only be created for expense categories.',
      );
    }

    const budget = this.budgetRepository.create({
      ...createBudgetDto,
      periodStart: new Date(createBudgetDto.periodStart),
      periodEnd: new Date(createBudgetDto.periodEnd),
      category,
      user,
    });

    return this.budgetRepository.save(budget);
  }

  findAll(user: UserEntity): Promise<BudgetEntity[]> {
    return this.budgetRepository.find({
      where: { user: { uuid: user.uuid } },
      relations: ['category'],
      order: { periodStart: 'DESC' },
    });
  }

  async findOne(uuid: string, user: UserEntity): Promise<BudgetEntity> {
    const budget = await this.budgetRepository.findOne({
      where: { uuid, user: { uuid: user.uuid } },
      relations: ['category'],
    });

    if (!budget) {
      throw new NotFoundException(`Budget with uuid "${uuid}" not found`);
    }

    return budget;
  }

  async update(
    uuid: string,
    updateBudgetDto: UpdateBudgetDto,
    user: UserEntity,
  ): Promise<BudgetEntity> {
    const budget = await this.findOne(uuid, user);

    if (updateBudgetDto.periodStart || updateBudgetDto.periodEnd) {
      await this.ensureDateRange(
        updateBudgetDto.periodStart ?? budget.periodStart.toISOString(),
        updateBudgetDto.periodEnd ?? budget.periodEnd.toISOString(),
      );
    }

    if (updateBudgetDto.categoryId) {
      const category = await this.categoriesService.findOne(
        updateBudgetDto.categoryId,
        user,
      );
      if (category.type !== CategoryType.EXPENSE) {
        throw new BadRequestException(
          'Budgets can only be created for expense categories.',
        );
      }
      budget.category = category;
    }

    const merged = this.budgetRepository.merge(budget, {
      ...updateBudgetDto,
      periodStart: updateBudgetDto.periodStart
        ? new Date(updateBudgetDto.periodStart)
        : budget.periodStart,
      periodEnd: updateBudgetDto.periodEnd
        ? new Date(updateBudgetDto.periodEnd)
        : budget.periodEnd,
    });

    return this.budgetRepository.save(merged);
  }

  async remove(uuid: string, user: UserEntity): Promise<void> {
    const budget = await this.findOne(uuid, user);
    await this.budgetRepository.delete({ uuid });
  }

  async getSummaries(user: UserEntity): Promise<BudgetSummary[]> {
    const budgets = await this.findAll(user);
    const summaries = await Promise.all(
      budgets.map(async (budget) => {
        const spent = await this.getSpentAmountForBudget(budget);
        const remaining = Number(budget.limitAmount) - spent;
        const utilization =
          Number(budget.limitAmount) > 0
            ? Math.min(spent / Number(budget.limitAmount), 1)
            : 0;

        return {
          budget,
          spent,
          remaining,
          utilization,
        };
      }),
    );

    return summaries;
  }

  async getSpentAmountForBudget(budget: BudgetEntity): Promise<number> {
    const { periodStart, periodEnd, category } = budget;
    const result = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('COALESCE(SUM(transaction.amount), 0)', 'total')
      .where('transaction.category_id = :categoryId', {
        categoryId: category.uuid,
      })
      .andWhere('transaction.type = :type', { type: TransactionType.EXPENSE })
      .andWhere('transaction.date BETWEEN :start AND :end', {
        start: periodStart,
        end: periodEnd,
      })
      .getRawOne();

    return Number(result.total);
  }

  async findBudgetsByCategoryAndDate(
    categoryId: string,
    date: Date,
  ): Promise<BudgetEntity[]> {
    return this.budgetRepository
      .createQueryBuilder('budget')
      .leftJoinAndSelect('budget.category', 'category')
      .where('budget.category_id = :categoryId', { categoryId })
      .andWhere(':date BETWEEN budget.period_start AND budget.period_end', {
        date,
      })
      .getMany();
  }

  private async ensureDateRange(
    start: string,
    end: string,
  ): Promise<void> {
    const startDate = new Date(start);
    const endDate = new Date(end);

    if (startDate >= endDate) {
      throw new BadRequestException(
        'Budget period start date must be before end date.',
      );
    }
  }
}

