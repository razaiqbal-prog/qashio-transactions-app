import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  TRANSACTION_CREATED_EVENT,
  TRANSACTION_UPDATED_EVENT,
} from '../../events/events.constants';
import { BudgetsService } from '../budgets.service';
import { TransactionType } from '../../transactions/transaction-type.enum';

interface TransactionEventPayload {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
}

@Injectable()
export class BudgetEventsListener {
  private readonly logger = new Logger(BudgetEventsListener.name);

  constructor(private readonly budgetsService: BudgetsService) {}

  @OnEvent(TRANSACTION_CREATED_EVENT, { async: true })
  @OnEvent(TRANSACTION_UPDATED_EVENT, { async: true })
  async handleTransactionEvent(payload: TransactionEventPayload) {
    if (!payload?.categoryId || payload.type !== TransactionType.EXPENSE) {
      return;
    }

    const budgets = await this.budgetsService.findBudgetsByCategoryAndDate(
      payload.categoryId,
      new Date(payload.date),
    );

    if (!budgets.length) {
      return;
    }

    for (const budget of budgets) {
      const spent = await this.budgetsService.getSpentAmountForBudget(budget);
      const remaining = Number(budget.limitAmount) - spent;

      if (remaining <= 0) {
        this.logger.warn(
          `Budget "${budget.category.name}" exceeded by ${Math.abs(remaining).toFixed(2)}`,
        );
      } else if (spent / Number(budget.limitAmount) >= 0.9) {
        this.logger.log(
          `Budget "${budget.category.name}" is at ${(
            (spent / Number(budget.limitAmount)) *
            100
          ).toFixed(0)}% utilization`,
        );
      }
    }
  }
}

