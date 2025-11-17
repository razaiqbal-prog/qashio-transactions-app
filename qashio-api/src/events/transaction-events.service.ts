import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

import {
  TRANSACTION_CREATED_EVENT,
  TRANSACTION_DELETED_EVENT,
  TRANSACTION_UPDATED_EVENT,
  TRANSACTIONS_TOPIC,
} from './events.constants';
import { KafkaService } from './kafka.service';
import { TransactionEntity } from '../transactions/entities/transaction.entity';

type TransactionEventType = 'created' | 'updated';

@Injectable()
export class TransactionEventsService {
  constructor(
    private readonly kafkaService: KafkaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async emitTransactionUpserted(
    type: TransactionEventType,
    transaction: TransactionEntity,
  ): Promise<void> {
    const payload = this.serializeTransaction(transaction);
    const eventName =
      type === 'created'
        ? TRANSACTION_CREATED_EVENT
        : TRANSACTION_UPDATED_EVENT;

    this.eventEmitter.emit(eventName, payload);
    await this.kafkaService.emit(TRANSACTIONS_TOPIC, {
      event: eventName,
      data: payload,
    });
  }

  async emitTransactionDeleted(
    transaction: TransactionEntity,
  ): Promise<void> {
    const payload = this.serializeTransaction(transaction);
    this.eventEmitter.emit(TRANSACTION_DELETED_EVENT, payload);
    await this.kafkaService.emit(TRANSACTIONS_TOPIC, {
      event: TRANSACTION_DELETED_EVENT,
      data: payload,
    });
  }

  private serializeTransaction(transaction: TransactionEntity) {
    const baseCategoryId =
      transaction.category?.uuid ??
      (transaction as TransactionEntity & { categoryId?: string }).categoryId ??
      null;

    return {
      uuid: transaction.uuid,
      id: transaction.id,
      amount: Number(transaction.amount),
      type: transaction.type,
      date: transaction.date?.toISOString(),
      categoryId: baseCategoryId,
      categoryName: transaction.category?.name ?? null,
      note: transaction.note,
      createdAt: transaction.createdAt?.toISOString(),
      updatedAt: transaction.updatedAt?.toISOString(),
    };
  }
}

