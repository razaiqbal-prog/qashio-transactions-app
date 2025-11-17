import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { KafkaService } from './kafka.service';
import { TransactionEventsService } from './transaction-events.service';

@Module({
  imports: [ConfigModule],
  providers: [KafkaService, TransactionEventsService],
  exports: [TransactionEventsService],
})
export class EventsModule {}

