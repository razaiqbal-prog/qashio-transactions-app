import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { CategoriesModule } from '../categories/categories.module';
import { TransactionEntity } from '../transactions/entities/transaction.entity';
import { BudgetsController } from './budgets.controller';
import { BudgetsService } from './budgets.service';
import { BudgetEntity } from './entities/budget.entity';
import { BudgetEventsListener } from './listeners/budget-events.listener';

@Module({
  imports: [
    TypeOrmModule.forFeature([BudgetEntity, TransactionEntity]),
    CategoriesModule,
    AuthModule,
  ],
  controllers: [BudgetsController],
  providers: [BudgetsService, BudgetEventsListener],
  exports: [BudgetsService],
})
export class BudgetsModule {}

